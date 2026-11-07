// npm run transform
// Merges the Wikipedia list (backbone: year, edition, word, sponsor location)
// with the Bee's official history pages (age, cross-check on words), applies
// documented resolutions, geocodes sponsor locations offline, and writes
// data/processed/*.json plus data/quality-report.md.
import fs from 'node:fs';
import path from 'node:path';
import cities from 'all-the-cities';
import { readTsv, writeJson, fold, letters, surname } from './lib.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const raw = (f) => path.join(ROOT, 'data/raw', f);
const wiki = readTsv(raw('wikipedia_list.tsv'));
const official = readTsv(raw('official_champions.tsv'));
const supplemental = readTsv(raw('supplemental.tsv'));
const resolutions = readTsv(raw('resolutions.tsv'));
const sponsorTypes = Object.fromEntries(readTsv(raw('sponsor_types.tsv')).map((r) => [r.sponsor, r.type]));
// U.S. Census Bureau regions
const REGION = {};
for (const [r, codes] of Object.entries({
  Northeast: 'CT ME MA NH RI VT NJ NY PA', Midwest: 'IL IN MI OH WI IA KS MN MO NE ND SD',
  South: 'DE DC FL GA MD NC SC VA WV AL KY MS TN AR LA OK TX', West: 'AZ CO ID MT NV NM UT WY AK CA HI OR WA',
})) for (const c of codes.split(' ')) REGION[c] = r;
const qa = { disagreements: [], resolved: [], unmatched: [], geocode: [], missing: [], notes: [] };

// ---- known special cases (each documented in SCHEMA.md) --------------------
const NO_BEE = { 1943: 'World War II', 1944: 'World War II', 1945: 'World War II', 2020: 'COVID-19 pandemic' };
const SPELL_OFF = {
  2022: 'https://en.wikipedia.org/wiki/Scripps_National_Spelling_Bee',
  2026: 'https://www.wbtv.com/2026/05/29/14-year-old-boy-battles-nerves-dominates-spell-off-win-national-spelling-bee/',
};
const FORMAT_NOTES = {
  1998: 'First champion from outside the United States (Kingston, Jamaica).',
  2019: 'The Bee ran out of words hard enough to separate the finalists: eight co-champions.',
  2021: 'Format overhaul: preliminary test dropped; held at ESPN Wide World of Sports, Florida.',
};

// ---- match official rows to Wikipedia rows -----------------------------------
const usedOfficial = new Set();
function findOfficial(w) {
  const sn = surname(w.winner);
  const cands = official.map((o, i) => ({ o, i })).filter(({ o, i }) => !usedOfficial.has(i) && surname(o.champion) === sn);
  const byYear = cands.filter(({ o }) => o.year === w.year);
  const pick = byYear[0] ?? cands.find(({ o }) => !o.year && fold(o.word) === fold(w.word)) ?? (cands.length === 1 && !cands[0].o.year ? cands[0] : null);
  if (pick) usedOfficial.add(pick.i);
  return pick?.o ?? null;
}

const stateCodes = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/states.json'), 'utf8'));
const ALIASES = {};
function geocode(city, region) {
  const name = ALIASES[fold(city)] ?? fold(city);
  let country = 'US', admin = stateCodes[region];
  if (region === 'Jamaica') { country = 'JM'; admin = null; }
  if (region === 'Puerto Rico') { country = 'PR'; admin = null; }
  const hits = cities
    .filter((c) => c.country === country && (!admin || c.adminCode === admin) && (fold(c.name) === name || fold(c.altName || '').split(',').includes(name)))
    .sort((a, b) => b.population - a.population);
  return hits[0] ? { lat: hits[0].loc.coordinates[1], lon: hits[0].loc.coordinates[0], geonameId: hits[0].cityId } : null;
}

const champions = [];
for (const w of wiki) {
  const o = findOfficial(w);
  const sup = supplemental.find((s) => s.year === w.year && surname(s.champion) === surname(w.winner));
  const res = resolutions.filter((r) => r.year === w.year && r.champion_surname === surname(w.winner));
  let word = w.word;
  let coordsOverride = null;
  let [city, region] = w.sponsor_location.includes(',') ? w.sponsor_location.split(',').map((s) => s.trim()) : [w.sponsor_location, 'New York'];

  if (o && fold(o.word) !== fold(w.word)) qa.disagreements.push(`${w.year} ${w.winner}: Wikipedia “${w.word}” vs official “${o.word}”`);
  for (const r of res) {
    if (r.field === 'word') word = r.value;
    if (r.field === 'city') city = r.value;
    if (r.field === 'coords') coordsOverride = r.value.split(',').map(Number);
    qa.resolved.push(`${w.year} ${w.winner}: ${r.field} → “${r.value}”. ${r.reason} (${r.source_url})`);
  }
  if (o && fold(o.word) !== fold(word)) qa.notes.push(`UNRESOLVED word mismatch ${w.year} ${w.winner}`);
  if (!o && !sup) qa.unmatched.push(`${w.year} ${w.winner}: no official history entry matched`);
  // Casing: keep Wikipedia's (it capitalizes Purim, Laodicean, Ursprache, Feldenkrais).
  // The official decade pages capitalize a few more (Chihuahua, Murraya) but the
  // official per-year page for 1967 uses lowercase, so casing differences are only noted.
  if (o && o.word !== word && fold(o.word) === fold(word)) qa.notes.push(`${w.year}: casing differs — Wikipedia “${word}”, official decade page “${o.word}” (kept Wikipedia)`);
  const geo = coordsOverride ? { lat: coordsOverride[0], lon: coordsOverride[1] } : geocode(city, region);
  if (!geo) qa.geocode.push(`${w.year} ${city}, ${region}`);
  const age = o?.age ? +o.age : sup?.age ? +sup.age : null;
  if (age == null) qa.missing.push(`${w.year} ${w.winner}: age unknown`);

  champions.push({
    year: +w.year,
    edition: +w.edition,
    decade: Math.floor(+w.year / 10) * 10,
    name: w.winner,
    name_official: o?.champion ?? sup?.champion ?? null,
    age,
    age_source: o ? 'official' : sup ? 'news' : null,
    sponsor: w.sponsor,
    city, region,
    country: region === 'Jamaica' ? 'Jamaica' : region === 'Puerto Rico' ? 'Puerto Rico (US territory)' : 'United States',
    state: stateCodes[region] ?? null,
    census_region: REGION[stateCodes[region]] ?? 'Outside the 50 states',
    sponsor_type: sponsorTypes[w.sponsor] ?? (qa.notes.push(`${w.year}: sponsor type unclassified`), 'unclassified'),
    lat: geo?.lat ?? null, lon: geo?.lon ?? null,
    word,
    joint: w.joint === '†',
    spell_off: Boolean(SPELL_OFF[w.year]),
  });
}
for (const [i, o] of official.entries()) if (!usedOfficial.has(i)) qa.unmatched.push(`official row not matched: ${o.champion} (${o.word})`);

// ---- words table: one row per competition-ending word ----------------------
const wordMap = new Map();
for (const c of champions) {
  const key = `${c.year}|${fold(c.word)}`;
  if (!wordMap.has(key)) wordMap.set(key, { year: c.year, decade: c.decade, word: c.word, letters: letters(c.word).length, champions: [] });
  wordMap.get(key).champions.push(c.name);
}
const words = [...wordMap.values()];
// Pronouncer's-card notes: part of speech, a short paraphrased definition, and an
// original example sentence for each word (data/raw/word_notes.tsv).
const notes = readTsv(raw('word_notes.tsv'));
for (const w of words) {
  const n = notes.find((x) => +x.year === w.year && fold(x.word) === fold(w.word));
  if (!n) { qa.missing.push(`${w.year} ${w.word}: no definition or sentence`); continue; }
  Object.assign(w, { part_of_speech: n.part_of_speech, definition: n.definition, sentence: n.sentence, meaning_source: n.meaning_source });
  if (!fold(n.sentence).includes(fold(w.word))) qa.notes.push(`${w.year} ${w.word}: sentence does not contain the exact word form`);
}
const repeatWords = Object.entries(words.reduce((m, w) => ((m[fold(w.word)] ??= []).push(w.year), m), {})).filter(([, ys]) => ys.length > 1);
for (const [w, ys] of repeatWords) qa.notes.push(`Word won more than once: “${w}” (${ys.join(', ')})`);

// ---- years table --------------------------------------------------------------
const first = Math.min(...champions.map((c) => c.year)), last = Math.max(...champions.map((c) => c.year));
const years = [];
for (let y = first; y <= last; y++) {
  const cs = champions.filter((c) => c.year === y);
  years.push({ year: y, held: cs.length > 0, reason_not_held: NO_BEE[y] ?? null, champions: cs.length,
    spell_off: Boolean(SPELL_OFF[y]), note: FORMAT_NOTES[y] ?? null });
  if (!cs.length && !NO_BEE[y]) qa.notes.push(`${y}: no champion and no documented cancellation`);
}

// ---- official year pages: hometowns, field size, prize, venue, officials ----
// data/raw/official_years.tsv has one row per champion, extracted from
// history.spellingbee.com/year/YYYY/.
const yearRows = readTsv(raw('official_years.tsv'));
const extraCoords = Object.fromEntries(readTsv(raw('hometown_coords.tsv')).map((r) => [r.place, r]));
const cpi = Object.fromEntries(readTsv(raw('cpi_u_annual.tsv')).map((r) => [+r.year, { cpi: +r.cpi, estimate: r.estimate === 'yes' }]));
const CPI_BASE_YEAR = Math.max(...Object.entries(cpi).filter(([, v]) => !v.estimate).map(([y]) => +y));

for (const c of champions) {
  const r = yearRows.find((y) => +y.year === c.year && surname(y.champion) === surname(c.name));
  if (!r) { qa.unmatched.push(`${c.year} ${c.name}: no official year-page row`); continue; }
  const [hcity, hregion] = r.hometown.split(',').map((s) => s.trim());
  const hit = extraCoords[r.hometown];
  const geo = hit ? { lat: +hit.lat, lon: +hit.lon } : geocode(hcity, hregion);
  if (!geo) qa.geocode.push(`${c.year} ${c.name}: hometown “${r.hometown}” not found (left unmapped)`);
  Object.assign(c, {
    hometown: r.hometown, home_city: hcity, home_region: hregion,
    home_state: stateCodes[hregion] ?? null,
    home_census_region: REGION[stateCodes[hregion]] ?? 'Outside the 50 states',
    home_lat: geo?.lat ?? null, home_lon: geo?.lon ?? null,
  });
  if (fold(hcity) !== fold(c.city)) qa.notes.push(`${c.year} ${c.name}: hometown ${r.hometown} differs from sponsor location ${c.city}, ${c.region}`);
}
for (const r of yearRows) if (!champions.some((c) => c.year === +r.year && surname(c.name) === surname(r.champion))) qa.unmatched.push(`official year row not matched: ${r.year} ${r.champion}`);

// Prize text → dollars. Two special cases are stated on the official pages.
const PRIZE_SPECIAL = {
  '$500 in gold pieces': { usd: 500, note: 'Paid in gold pieces.' },
  '$500 in war bonds plus a $150 cash prize': { usd: 650, note: '$500 in war bonds (face value) plus $150 cash.' },
};
const splitList = (s) => (s && s !== 'n/a' ? s.split(';').map((x) => x.trim()).filter(Boolean) : []);
const personKey = (s) => fold(s).replace(/\b(dr|mrs|mr|ms|professor|sen|rev|major general)\.?\s+/g, '').replace(/[.,]/g, '').replace(/\s+/g, ' ').trim();
const venueInfo = Object.fromEntries(readTsv(raw('venues.tsv')).map((v) => [v.venue, v]));
const haversineMi = (a, b) => {
  const R = 3958.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
};
const bees = [];
for (const y of years.filter((y) => y.held)) {
  const rs = yearRows.filter((r) => +r.year === y.year);
  if (!rs.length) { qa.missing.push(`${y.year}: no official year page`); continue; }
  const r = rs[0];
  for (const f of ['spellers', 'prize', 'venue']) if (new Set(rs.map((x) => x[f])).size > 1) qa.notes.push(`${y.year}: co-champion rows disagree on ${f}`);
  const special = PRIZE_SPECIAL[r.prize];
  const usd = special?.usd ?? +r.prize.replace(/[^0-9]/g, '');
  if (!usd) qa.missing.push(`${y.year}: prize “${r.prize}” not parsed`);
  const venueName = r.venue.split(/,| in | at the /)[0].replace(/\s*\(.*\)/, '').trim();
  bees.push({
    year: y.year, spellers: +r.spellers || null, prize_text: r.prize, prize_usd: usd,
    prize_note: special?.note ?? null,
    prize_real: Math.round((usd * cpi[CPI_BASE_YEAR].cpi) / cpi[y.year].cpi),
    cpi_base_year: CPI_BASE_YEAR,
    venue: venueName, venue_full: r.venue,
    venue_city: venueInfo[venueName]?.city ?? (qa.missing.push(`${y.year}: venue “${venueName}” has no coordinates`), null),
    venue_lat: venueInfo[venueName] ? +venueInfo[venueName].lat : null,
    venue_lon: venueInfo[venueName] ? +venueInfo[venueName].lon : null,
    pronouncers: splitList(r.pronouncers), judges: splitList(r.judges),
    champions: y.champions, spell_off: y.spell_off, note: y.note,
  });
  if (!+r.spellers) qa.missing.push(`${y.year}: speller count missing`);
}

// Distance each champion travelled from hometown to that year's venue.
for (const c of champions) {
  const b = bees.find((x) => x.year === c.year);
  c.miles_to_venue = b?.venue_lat != null && c.home_lat != null ? haversineMi({ lat: c.home_lat, lon: c.home_lon }, { lat: b.venue_lat, lon: b.venue_lon }) : null;
}

// Champions who came back as officials: match judge/pronouncer names to champions.
const champByKey = new Map();
for (const c of champions) for (const n of [c.name, c.name_official].filter(Boolean)) {
  const k = personKey(n).split(' ');
  champByKey.set(`${k[0]} ${k.at(-1)}`, c);
}
const alumniMap = new Map();
for (const b of bees) for (const [role, people] of [['pronouncer', b.pronouncers], ['judge', b.judges]]) for (const p of people) {
  const k = personKey(p).split(' ');
  const c = champByKey.get(`${k[0]} ${k.at(-1)}`);
  if (!c || b.year <= c.year) continue;
  if (!alumniMap.has(c.name)) alumniMap.set(c.name, { name: c.name, champion_year: c.year, word: c.word, roles: [] });
  alumniMap.get(c.name).roles.push({ year: b.year, role });
}
const alumni = [...alumniMap.values()].sort((a, b) => a.champion_year - b.champion_year);
qa.notes.push(`Champions who returned as officials: ${alumni.map((a) => `${a.name} (${a.champion_year})`).join(', ')}`);

const outDir = path.join(ROOT, 'data/processed');
fs.mkdirSync(outDir, { recursive: true });
writeJson(path.join(outDir, 'bees.json'), bees);
writeJson(path.join(outDir, 'alumni.json'), alumni);
writeJson(path.join(outDir, 'champions.json'), champions);
writeJson(path.join(outDir, 'words.json'), words);
writeJson(path.join(outDir, 'years.json'), years);
writeJson(path.join(ROOT, 'data/cache/qa-transform.json'), qa);
console.log(`champions ${champions.length}, words ${words.length}, years ${years.length} (${first}–${last})`);
for (const [k, v] of Object.entries(qa)) console.log(`  ${k}: ${v.length}`, v.slice(0, 12));
