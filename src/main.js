import * as Plot from '@observablehq/plot';
import * as topojson from 'topojson-client';
import us from 'us-atlas/states-10m.json';
import findings from '../data/findings.json';
import champions from '../data/processed/champions.json';
import words from '../data/processed/words.json';
import bees from '../data/processed/bees.json';
import states from '../scripts/states.json';
import { renderGoogleMap } from './google-map.js';
import { initGame } from './game.js';

const F = findings;
const H = F.headline;
const $ = (sel, root = document) => root.querySelector(sel);
const fmt = (n) => n.toLocaleString('en-US');
const usd = (n) => `$${fmt(n)}`;
const w = (s) => `<span class="word">${s}</span>`;
const list = (xs) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const theme = () => ({
  ink: css('--ink'), ink2: css('--ink-2'), muted: css('--muted'), grid: css('--grid'), surface: css('--surface'), honey: css('--honey'),
  s: [1, 2, 3, 4, 5].map((i) => css(`--series-${i}`)), seq: [css('--seq-100'), css('--seq-650')],
});
const SRC_CHAMPS = 'Source: Wikipedia list of champions, cross-checked against history.spellingbee.com.';
const SRC_YEARS = 'Source: history.spellingbee.com year pages.';
const stateName = Object.fromEntries(Object.entries(states).map(([n, c]) => [c, n]));

// ---------- stage ----------------------------------------------------------------
document.querySelectorAll('[data-f="first"]').forEach((el) => (el.textContent = H.first_year));
document.querySelectorAll('[data-f="latest"]').forEach((el) => (el.textContent = H.latest_year));
const latest = champions.filter((c) => c.year === H.latest_year);
const latestWord = latest[0].word;
$('#tiles').innerHTML = [...latestWord].map((ch, i) => `<span style="animation-delay:${i * 45}ms">${ch}</span>`).join('');
$('#tile-caption').textContent = `${H.latest_year} championship word · ${latest.map((c) => `${c.name}, ${c.age}, ${c.hometown}`).join('; ')}`;
$('#dek').innerHTML = `Since ${H.first_year}, ${fmt(H.champions)} children have won the Scripps National Spelling Bee, from ${w('gladiolus')} to ${w(latestWord)}. A century of winning words shows a contest that got harder, bigger, richer and more Southern, and that ended up run by its own champions.`;
const A = F.age;
const share1314 = Math.round((100 * ((A.counts[13] ?? 0) + (A.counts[14] ?? 0))) / A.known);
$('#stats').innerHTML = [
  ['Bees held', H.bees_held],
  ['Champions', H.champions],
  ['Speller appearances', fmt(F.field.total_appearances)],
  [`Champions aged 13 or 14`, `${share1314}%`],
].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

// ---------- helpers -------------------------------------------------------------
function section(id, { placard, title, caption, source, note }) {
  const el = document.getElementById(id);
  if (placard) $('[data-placard]', el).innerHTML = `<b>${placard[0]}</b><span>${placard[1]}</span>`;
  $('[data-title]', el).innerHTML = title;
  $('[data-caption]', el).innerHTML = caption;
  $('[data-source]', el).textContent = source;
  if (note) $('[data-note]', el).innerHTML = note;
  return el;
}
function table(el, cols, rows) {
  $('details.table > div', el).innerHTML = `<table><thead><tr>${cols.map((c) => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${
    rows.map((r) => `<tr>${cols.map((c) => `<td>${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function mount(box, svg, label) {
  box.replaceChildren(svg);
  box.setAttribute('aria-label', label);
}
function legend(box, items) {
  box.innerHTML = items.map(([label, color, cls]) => `<span><i class="${cls ?? ''}" style="background:${color}"></i>${label}</span>`).join('');
}
const width = (box) => Math.min(box.clientWidth || 900, 1000);
const base = (t, box, extra = {}) => ({
  width: width(box), marginLeft: 48, marginBottom: 36, marginTop: 24,
  style: { color: t.ink2, fontSize: '12px', background: 'transparent', overflow: 'visible' }, ...extra,
});
const tip = (t) => ({ fill: t.surface, stroke: t.grid, fontSize: 13 });
const narrow = (box) => width(box) < 560;

// ---------- 1. word wall ------------------------------------------------------------
const R = F.rarity;
const absentRecent = R.era.at(-1);
const wallEl = section('wall', {
  placard: [`${H.words}`, 'championship words'],
  title: 'Every word that ever won the Bee',
  caption: `From ${w('gladiolus')} in ${H.first_year} to ${w(latestWord)} in ${H.latest_year}. Highlighted words don’t appear at all in a large sample of modern English text. Tap any word to try spelling it yourself.`,
  source: `${SRC_CHAMPS} Frequency: wordfreq.`,
});
const byDecade = Object.entries(words.reduce((m, x) => ((m[x.decade] ??= []).push(x), m), {}));
$('#wall-words').innerHTML = byDecade.map(([d, ws]) => `<div class="decade" role="listitem"><b>${d}s</b><div>${ws.map((x) =>
  `<button type="button" class="chip${x.zipf === 0 ? ' absent' : ''}" data-word="${x.year}|${x.word}" title="${x.year} · ${x.champions.join(', ')} · ${x.letters} letters${x.zipf === 0 ? ' · not found in modern English text' : ''}">${x.word}<sup>${String(x.year).slice(2)}</sup></button>`).join('')}</div></div>`).join('')
  + `<p class="wall-key"><span><span class="chip">word<sup>25</sup></span> year it won</span><span><span class="chip absent">word</span> not found in modern English text</span></p>`;

// ---------- 2. rarity --------------------------------------------------------------
const rarEl = section('rarity', {
  placard: [`${absentRecent.absent_share}%`, `of winners since 2000 aren’t found in modern English`],
  title: 'The winning words have left everyday English behind',
  caption: `In today’s written English, the typical winning word from ${R.era[0].era} still turns up (median frequency score <b>${R.era[0].median_zipf}</b>). For ${R.era.at(-1).era} the median is <b>${R.era.at(-1).median_zipf}</b>, and ${absentRecent.absent_share}% of those winners never appear in a large modern text sample, up from ${R.era[0].absent_share}% before 1960. The last everyday word to win was ${w(R.last_common_word)} in ${R.last_common_year}.`,
  source: 'Frequency: wordfreq (Zipf scale for modern English: 3 ≈ once per million words, 0 = not found). Words: Wikipedia, cross-checked against history.spellingbee.com.',
});
function drawRarity() {
  const t = theme(), box = $('.plot', rarEl);
  const eras = R.era.map((e) => { const [a, b] = e.era.split('–').map(Number); return { ...e, a, b }; });
  mount(box, Plot.plot({
    ...base(t, box, { marginLeft: 70 }), height: 340,
    x: { label: null, tickFormat: 'd' },
    y: { label: 'How common today (Zipf)', grid: true, domain: [-0.3, 5], ticks: [0, 1, 2, 3, 4, 5], tickFormat: (d) => (d === 0 ? 'not found' : d) },
    marks: [
      Plot.gridY({ stroke: t.grid, strokeOpacity: 1, ticks: [0, 1, 2, 3, 4, 5] }),
      Plot.ruleY([3], { stroke: t.muted, strokeDasharray: '2 4' }),
      Plot.text([3], { x: H.latest_year, y: 3, text: () => 'everyday words', textAnchor: 'end', dy: -7, fill: t.muted, fontSize: 11 }),
      Plot.dot(words, { x: 'year', y: 'zipf', r: 4.5, fill: t.s[0], stroke: t.surface, strokeWidth: 1.5 }),
      Plot.link(eras, { x1: 'a', x2: 'b', y1: 'median_zipf', y2: 'median_zipf', stroke: t.s[1], strokeWidth: 3 }),
      Plot.text(eras, { x: (d) => (d.a + d.b) / 2, y: 'median_zipf', text: (d) => `median ${d.median_zipf}`, dy: -11, fill: t.ink, fontSize: 12, fontWeight: 600, stroke: t.surface, strokeWidth: 4 }),
      Plot.tip(words, Plot.pointer({ x: 'year', y: 'zipf', ...tip(t), title: (d) => `${d.year}: ${d.word}\nZipf ${d.zipf}${d.zipf === 0 ? ' (not found)' : ''}` })),
    ],
  }), 'Dot chart of how common each winning word is in modern English; era medians drawn as orange lines fall from about 2 to 0.');
}
table(rarEl, [['Year', (d) => d.year], ['Word', (d) => w(d.word)], ['Zipf frequency', (d) => d.zipf]], words);

// ---------- 3. letter fingerprint ------------------------------------------------------
const L = F.letters;
const letEl = section('letters', {
  placard: ['0', `winning words with a ${L.never.map((x) => x.toUpperCase()).join(' or a ')}`],
  title: `No winning word has ever contained a ${L.never.map((x) => x.toUpperCase()).join(' or a ')}`,
  caption: `Across ${fmt(L.total_letters)} letters of winning words, ${list(L.over.map((x) => `<b>${x.letter.toUpperCase()}</b> (${x.ratio.toFixed(1)}×)`))} show up far more often than in everyday English vocabulary, the fingerprint of Latin, Greek and French spellings like ${w('-ous')}, ${w('ch')} and ${w('-um')}. ${list(L.under.map((x) => `<b>${x.letter.toUpperCase()}</b>`))} are the most underused common letters.`,
  source: 'Baseline: letter frequencies in the 50,000 most common English words (wordfreq), each word counted once. Letters with fewer than 10 uses are shown but not called out.',
});
function drawLetters() {
  const t = theme(), box = $('.plot', letEl);
  legend($('.legend', letEl), [['More common in winning words', t.s[0]], ['Less common', t.s[1]], ['Faded: fewer than 10 uses', t.muted]]);
  const data = L.rows.map((r) => ({ ...r, L: r.letter.toUpperCase(), log: r.ratio > 0 ? Math.log2(r.ratio) : null }));
  const order = [...data].sort((a, b) => (b.log ?? -9) - (a.log ?? -9)).map((d) => d.L);
  const ticks = [0.25, 0.5, 1, 2];
  mount(box, Plot.plot({
    ...base(t, box, { marginLeft: 28, marginRight: 52 }), height: 26 * 20 + 50,
    x: { label: 'Times as common as in everyday English (log scale)', domain: [-2.2, 1.2], ticks: ticks.map(Math.log2), tickFormat: (d) => `${2 ** d}×`, grid: true },
    y: { label: null, domain: order, padding: 0.18 },
    marks: [
      Plot.gridX({ stroke: t.grid, strokeOpacity: 1, ticks: ticks.map(Math.log2) }),
      Plot.barX(data.filter((d) => d.log != null), { x: 'log', y: 'L', fill: (d) => (d.log >= 0 ? t.s[0] : t.s[1]), fillOpacity: (d) => (d.winning_count >= 10 ? 1 : 0.45), rx: 3 }),
      Plot.ruleX([0], { stroke: t.ink2 }),
      Plot.text(data.filter((d) => d.log != null && d.log >= 0), { x: 'log', y: 'L', text: (d) => `${d.ratio.toFixed(2)}×`, dx: 6, textAnchor: 'start', fill: t.ink2, fontSize: 11 }),
      Plot.text(data.filter((d) => d.log != null && d.log < 0), { x: 'log', y: 'L', text: (d) => `${d.ratio.toFixed(2)}×`, dx: -6, textAnchor: 'end', fill: t.ink2, fontSize: 11 }),
      Plot.text(data.filter((d) => d.log == null), { x: 0, y: 'L', text: () => 'never used', dx: -6, textAnchor: 'end', fill: t.ink, fontWeight: 600, fontSize: 11 }),
      Plot.axisY({ tickSize: 0, fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, fill: t.ink }),
      Plot.tip(data, Plot.pointerY({ x: (d) => d.log ?? 0, y: 'L', ...tip(t), title: (d) => `${d.L}: ${d.winning_count} uses in winning words\n${(d.winning_share * 100).toFixed(1)}% vs ${(d.baseline_share * 100).toFixed(1)}% in everyday English` })),
    ],
  }), `Diverging bar chart of each letter's frequency in winning words relative to everyday English. ${L.over.map((x) => x.letter.toUpperCase()).join(', ')} are most overrepresented; ${L.never.join(' and ').toUpperCase()} never appear.`);
}
table(letEl, [['Letter', (d) => d.letter.toUpperCase()], ['Uses in winning words', (d) => d.winning_count], ['Share in winning words', (d) => `${(d.winning_share * 100).toFixed(1)}%`], ['Share in everyday English', (d) => `${(d.baseline_share * 100).toFixed(1)}%`], ['Ratio', (d) => `${d.ratio}×`]], L.rows);

// ---------- 4. field size ---------------------------------------------------------------
const FL = F.field;
const fieldEl = section('field', {
  placard: [fmt(FL.peak.spellers), `spellers in ${FL.peak.year}, the largest field`],
  title: `From ${FL.first.spellers} spellers to ${FL.peak.spellers}`,
  caption: `The first Bee had <b>${FL.first.spellers}</b> spellers. The field passed 100 in ${FL.first_100} and 200 in ${FL.first_200}, then nearly doubled in one year, from ${FL.y2017} in 2017 to ${FL.y2018} in 2018, when a rule change let spellers in without winning a regional bee. It peaked at ${FL.peak.spellers} in ${FL.peak.year}; after the 2020 cancellation it restarted at ${FL.y2021}. In total, spellers have taken the stage <b>${fmt(FL.total_appearances)}</b> times.`,
  source: `${SRC_YEARS} No Bee was held in 1943–45 or 2020.`,
});
function drawField() {
  const t = theme(), box = $('.plot', fieldEl);
  const series = [];
  for (let y = H.first_year; y <= H.latest_year; y++) series.push(bees.find((b) => b.year === y) ?? { year: y, spellers: null });
  const notes = [
    { year: 1944, spellers: 75, text: 'No Bee\n1943–45', anchor: 'middle' },
    { year: 2018, spellers: FL.y2018, text: '2018 rule change', anchor: 'end' },
    { year: 2020.5, spellers: 360, text: 'No Bee\n2020', anchor: 'middle' },
  ];
  mount(box, Plot.plot({
    ...base(t, box), height: 320,
    x: { label: null, tickFormat: 'd' }, y: { label: 'Spellers', grid: true },
    marks: [
      Plot.gridY({ stroke: t.grid, strokeOpacity: 1 }),
      Plot.areaY(series, { x: 'year', y: 'spellers', fill: t.s[0], fillOpacity: 0.16, curve: 'step-after' }),
      Plot.lineY(series, { x: 'year', y: 'spellers', stroke: t.s[0], strokeWidth: 2, curve: 'step-after' }),
      Plot.ruleY([0], { stroke: t.ink2 }),
      Plot.dot([FL.peak], { x: 'year', y: 'spellers', r: 5, fill: t.s[0], stroke: t.surface, strokeWidth: 2 }),
      Plot.text([FL.peak], { x: 'year', y: 'spellers', text: (d) => `${d.spellers} in ${d.year}`, dy: -12, textAnchor: 'end', fill: t.ink, fontWeight: 600 }),
      ...['start', 'middle', 'end'].map((a) => Plot.text(notes.filter((d) => d.anchor === a), { x: 'year', y: 'spellers', text: 'text', textAnchor: a, dx: a === 'end' ? -8 : a === 'start' ? 6 : 0, fill: t.muted, fontSize: 11, lineHeight: 1.2 })),
      Plot.tip(bees, Plot.pointerX({ x: 'year', y: 'spellers', ...tip(t), title: (d) => `${d.year}: ${d.spellers} spellers\n${d.venue}` })),
    ],
  }), `Step chart of spellers per Bee, rising from ${FL.first.spellers} in ${FL.first.year} to a peak of ${FL.peak.spellers} in ${FL.peak.year}.`);
}
table(fieldEl, [['Year', (d) => d.year], ['Spellers', (d) => d.spellers], ['Venue', (d) => d.venue]], bees);

// ---------- 5. prize ---------------------------------------------------------------------
const P = F.prize;
const prizeEl = section('prize', {
  placard: [usd(P.low_real.real), `the ${P.low_real.year} prize in ${P.cpi_base_year} dollars`],
  title: `The champion’s prize lost most of its value for 60 years`,
  caption: `In ${P.cpi_base_year} dollars, the ${usd(P.y1926.usd)} prize of 1926 was worth <b>${usd(P.y1926.real)}</b>. It was cut to ${usd(P.depression_cut.to)} in ${P.depression_cut.year} and then barely raised while prices rose, so by ${P.low_real.year} the winner’s ${usd(P.low_real.usd)} was worth just <b>${usd(P.low_real.real)}</b>. The prize didn’t beat 1926’s real value again until ${P.first_year_above_1926_real.year}. Today’s ${usd(P.latest.usd)} is about ${P.latest_vs_1926_real} times the 1926 prize after inflation, and its real peak came in ${P.peak_real.year}.`,
  source: `${SRC_YEARS} Inflation: CPI-U annual averages (Federal Reserve Bank of Minneapolis), in ${P.cpi_base_year} dollars; ${H.latest_year} uses the ${P.cpi_base_year} index. 1946 counts $500 in war bonds at face value plus $150 cash.`,
});
function drawPrize() {
  const t = theme(), box = $('.plot', prizeEl);
  legend($('.legend', prizeEl), [[`Worth in ${P.cpi_base_year} dollars`, t.s[0]], ['Amount on the check', t.muted]]);
  const callouts = [
    { year: 1926, v: P.y1926.real, text: usd(P.y1926.real), anchor: 'start', dx: 4, dy: 16 },
    { year: P.low_real.year, v: P.low_real.real, text: `${usd(P.low_real.real)} in ${P.low_real.year}`, anchor: 'end', dx: -6, dy: -14 },
    { year: P.peak_real.year, v: P.peak_real.real, text: `${usd(P.peak_real.real)} in ${P.peak_real.year}`, anchor: 'end', dx: -8, dy: 0 },
  ];
  mount(box, Plot.plot({
    ...base(t, box, { marginLeft: 56 }), height: 340,
    x: { label: null, tickFormat: 'd' }, y: { label: 'Champion’s prize', grid: true, tickFormat: (d) => `$${d / 1000}k` },
    marks: [
      Plot.gridY({ stroke: t.grid, strokeOpacity: 1 }),
      Plot.lineY(P.series, { x: 'year', y: 'prize_usd', stroke: t.muted, strokeWidth: 2, strokeDasharray: '4 3', curve: 'step-after' }),
      Plot.lineY(P.series, { x: 'year', y: 'prize_real', stroke: t.s[0], strokeWidth: 2.5, curve: 'step-after' }),
      Plot.ruleY([0], { stroke: t.ink2 }),
      Plot.dot(callouts, { x: 'year', y: 'v', r: 4.5, fill: t.s[0], stroke: t.surface, strokeWidth: 2 }),
      ...callouts.map((c) => Plot.text([c], { x: 'year', y: 'v', text: 'text', textAnchor: c.anchor, dx: c.dx, dy: c.dy, fill: t.ink, fontWeight: 600, stroke: t.surface, strokeWidth: 4 })),
      Plot.tip(P.series, Plot.pointerX({ x: 'year', y: 'prize_real', ...tip(t), title: (d) => `${d.year}: ${d.prize_text}\nWorth ${usd(d.prize_real)} in ${P.cpi_base_year} dollars` })),
    ],
  }), `Line chart of the champion's prize, nominal and inflation-adjusted. In ${P.cpi_base_year} dollars it falls from ${usd(P.y1926.real)} in 1926 to ${usd(P.low_real.real)} in ${P.low_real.year}, then rises to ${usd(P.peak_real.real)} in ${P.peak_real.year}.`);
}
table(prizeEl, [['Year', (d) => d.year], ['Prize as stated', (d) => d.prize_text], [`In ${P.cpi_base_year} dollars`, (d) => usd(d.prize_real)]], P.series);

// ---------- 6. hometown map -----------------------------------------------------------------
const M = F.geography;
const top = M.top_states[0];
const far = M.farthest[0];
const mapEl = section('map', {
  placard: [`${top.count}`, `champions from ${stateName[top.state]}, the most of any state`],
  title: `Champions have come from ${M.states_with_champion} states, and ${stateName[top.state]} leads`,
  caption: `${stateName[top.state]} has produced <b>${top.count}</b> champions, followed by ${list(M.top_states.slice(1, 4).map((s) => `${stateName[s.state]} (${s.count})`))}. The most successful hometown is ${M.top_cities[0].place.split(',')[0]}, with ${M.top_cities[0].count}. ${M.venues_outside_dc_area.length === 1 ? `Every Bee but one (${M.venues_outside_dc_area[0].year}, in ${M.venues_outside_dc_area[0].city}) has been held in or next to Washington, D.C.;` : `${H.bees_held - M.venues_outside_dc_area.length} of ${H.bees_held} Bees were held in or next to Washington, D.C.;`} the farthest any champion travelled was about ${fmt(far.miles_to_venue)} miles, ${far.name} from ${far.hometown} in ${far.year}.`,
  source: `${SRC_YEARS} Coordinates: GeoNames, with Wikipedia for small towns.`,
  note: `Not on the U.S. map: ${list(M.outside_us_states.map((c) => `${c.name} (${c.year}, ${c.place})`))}. ${M.unmapped.map((c) => `The ${c.year} champion’s hometown is listed as “${c.hometown}”, which isn’t a single town, so it isn’t plotted.`).join(' ')} Circle size is champions per hometown.`,
});
const homeCount = champions.filter((c) => c.home_state).reduce((m, c) => ((m[c.home_state] = (m[c.home_state] ?? 0) + 1), m), {});
const nation = topojson.feature(us, us.objects.states);
let googleMap = false;
function drawMap() {
  if (googleMap) return;
  const t = theme(), box = $('.plot', mapEl);
  const max = Math.max(...Object.values(homeCount));
  const pts = M.cities.filter((c) => !M.outside_us_states.some((o) => c.place.startsWith(o.place.split(',')[0])));
  mount(box, Plot.plot({
    width: width(box), projection: 'albers-usa', style: { background: 'transparent', color: t.ink2, fontSize: '12px' },
    color: { type: 'linear', domain: [0, max], range: t.seq, unknown: t.grid, legend: true, label: 'Champions per state', width: 260 },
    r: { range: [3.5, 12] },
    marks: [
      Plot.geo(nation.features, { fill: (d) => homeCount[states[d.properties.name]] ?? null, stroke: t.surface, strokeWidth: 1 }),
      Plot.dot(pts, { x: 'lon', y: 'lat', r: 'count', fill: t.s[1], fillOpacity: 0.9, stroke: t.surface, strokeWidth: 1.5 }),
      Plot.tip(pts, Plot.pointer({ x: 'lon', y: 'lat', ...tip(t), title: (d) => `${d.place}\n${d.names.map((n, i) => `${n} (${d.years[i]})`).join('\n')}` })),
    ],
  }), `Map of champions' hometowns; ${stateName[top.state]} is darkest with ${top.count}.`);
}
table(mapEl, [['Year', (d) => d.year], ['Champion', (d) => d.name], ['Hometown', (d) => d.hometown ?? ''], ['Miles to the Bee', (d) => (d.miles_to_venue != null ? fmt(d.miles_to_venue) : '')]], champions);

// ---------- 7. region + newspapers -------------------------------------------------------------
const G = F.region, N = F.newspapers;
const REGIONS = ['Midwest', 'South', 'Northeast', 'West', 'Outside the 50 states'];
const shiftEl = section('shift', {
  placard: [`${G.midwest_share_pre1960}% → ${G.midwest_share_2000s}%`, 'Midwestern champions, before 1960 vs. since 2000'],
  title: 'The Bee moved south, and the newspapers left',
  caption: `Before 1960, <b>${G.midwest_share_pre1960}%</b> of champions came from the Midwest; since 2000 it’s <b>${G.midwest_share_2000s}%</b>, while the South grew from ${G.south_share_pre1960}% to ${G.south_share_2000s}%. Over the same years, local newspapers stopped sponsoring spellers. Newspapers sponsored every champion from ${H.first_year} through ${N.unbroken_newspaper_until}, and none since ${N.last_newspaper.name} in ${N.last_newspaper.year}.`,
  source: `${SRC_YEARS} Regions are U.S. Census Bureau regions of the champion’s hometown. Sponsor type classified by hand (data/raw/sponsor_types.tsv).`,
});
function drawShift() {
  const t = theme();
  const colors = [t.s[0], t.s[1], t.s[2], t.s[3], t.s[4]];
  legend($('#shift-legend'), REGIONS.map((r, i) => [r, colors[i]]));
  const rb = $('#shift-region'), nb = $('#shift-news');
  const data = G.by_decade.filter((d) => d.count > 0);
  const small = (box) => base(t, box, { height: 260, marginLeft: 40 });
  mount(rb, Plot.plot({
    ...small(rb),
    x: { label: null, type: 'band', tickFormat: (d) => `’${String(d).slice(2)}`, padding: 0.12 },
    y: { label: '%', grid: true, domain: [0, 100] },
    color: { domain: REGIONS, range: colors },
    marks: [
      Plot.barY(data, Plot.stackY({ order: REGIONS, x: 'decade', y: 'share', fill: 'region', stroke: t.surface, strokeWidth: 1.5,
        title: (d) => `${d.decade}s · ${d.region}\n${d.count} champions (${d.share}%)`, tip: tip(t) })),
      Plot.ruleY([0], { stroke: t.ink2 }),
    ],
  }), 'Stacked bars of champions by home region and decade; the Midwest share shrinks as the South grows.');
  mount(nb, Plot.plot({
    ...small(nb),
    x: { label: null, type: 'band', tickFormat: (d) => `’${String(d).slice(2)}`, padding: 0.12 },
    y: { label: '%', grid: true, domain: [0, 100] },
    marks: [
      Plot.gridY({ stroke: t.grid, strokeOpacity: 1 }),
      Plot.barY(N.by_decade, { x: 'decade', y: 'share', fill: t.s[0], rx: 3, title: (d) => `${d.decade}s\n${d.newspaper} of ${d.champions} champions (${d.share}%)`, tip: tip(t) }),
      Plot.text(N.by_decade.filter((d) => d.share === 0), { x: 'decade', y: 0, text: () => '0', dy: -8, fill: t.ink2, fontSize: 11 }),
      Plot.ruleY([0], { stroke: t.ink2 }),
    ],
  }), 'Bars of the share of champions sponsored by newspapers by decade: 100% until the 1990s, falling to 0% in the 2020s.');
}
table(shiftEl, [['Decade', (d) => `${d.decade}s`], ['Midwest', (d) => d.mw], ['South', (d) => d.so], ['Northeast', (d) => d.ne], ['West', (d) => d.we], ['Outside', (d) => d.out], ['Newspaper-sponsored', (d) => `${d.news}%`]],
  N.by_decade.map((n) => {
    const g = (r) => G.by_decade.find((x) => x.decade === n.decade && x.region === r)?.count ?? 0;
    return { decade: n.decade, mw: g('Midwest'), so: g('South'), ne: g('Northeast'), we: g('West'), out: g('Outside the 50 states'), news: n.share };
  }));

// ---------- 8. alumni ----------------------------------------------------------------------
const AL = F.alumni;
const almEl = section('alumni', {
  placard: [`${AL.pronouncer.bees}`, `Bees with ${AL.pronouncer.name} (${AL.pronouncer.champion_year} champion) at the microphone`],
  title: 'The Bee is run by its champions',
  caption: `${AL.count} former champions have come back as judges or pronouncers, for ${AL.total_role_years} Bee appearances in all. ${AL.pronouncer.name}, who won in ${AL.pronouncer.champion_year} with ${w(champions.find((c) => c.name === AL.pronouncer.name).word)}, has been a pronouncer at ${AL.pronouncer.bees} Bees since ${AL.pronouncer.first}. At the ${H.latest_year} Bee, ${AL.latest_panel.length} of the officials were former champions.`,
  source: `${SRC_YEARS} Officials as listed on each year’s page; champions matched by name.`,
});
function drawAlumni() {
  const t = theme(), box = $('.plot', almEl);
  legend($('.legend', almEl), [['Year they won', t.honey, 'ring'], ['Judge', t.s[0]], ['Pronouncer', t.s[1]]]);
  const people = AL.people.map((p) => ({ ...p, label: `${p.name}` }));
  const order = people.map((p) => p.label);
  const roles = people.flatMap((p) => p.roles.map((r) => ({ ...r, label: p.label })));
  const spans = people.map((p) => ({ label: p.label, x1: p.champion_year, x2: p.roles[0].year }));
  const nm = narrow(box);
  mount(box, Plot.plot({
    ...base(t, box, { marginLeft: nm ? 22 : 150, marginRight: 12 }), height: people.length * (nm ? 48 : 40) + 60,
    x: { label: null, tickFormat: 'd', domain: [1970, H.latest_year + 1] },
    y: { label: null, domain: order, padding: 0.4, axis: nm ? null : 'left' },
    marks: [
      Plot.gridX({ stroke: t.grid, strokeOpacity: 1 }),
      Plot.link(spans, { x1: 'x1', x2: 'x2', y1: 'label', y2: 'label', stroke: t.muted, strokeDasharray: '2 3' }),
      Plot.barX(roles, { x1: (d) => d.year - 0.42, x2: (d) => d.year + 0.42, y: 'label', fill: (d) => (d.role === 'pronouncer' ? t.s[1] : t.s[0]), title: (d) => `${d.label}\n${d.role} in ${d.year}`, tip: tip(t) }),
      Plot.dot(people, { x: 'champion_year', y: 'label', r: 6, fill: t.surface, stroke: t.honey, strokeWidth: 3, title: (d) => `${d.name} won in ${d.champion_year} with “${d.word}”`, tip: tip(t) }),
      ...(nm ? [Plot.text(people, { x: 'champion_year', y: 'label', text: 'name', dy: -15, textAnchor: 'start', dx: -6, fill: t.ink, fontSize: 11, fontWeight: 600 })] : []),
    ],
    marginTop: nm ? 30 : 24,
  }), `Timeline of ${AL.count} former champions serving as Bee officials; ${AL.pronouncer.name} served as pronouncer from ${AL.pronouncer.first} to ${AL.pronouncer.last}.`);
}
table(almEl, [['Champion', (d) => d.name], ['Won', (d) => d.champion_year], ['Role', (d) => [...new Set(d.roles.map((r) => r.role))].join(', ')], ['Years served', (d) => d.roles.length], ['First–last', (d) => `${d.roles[0].year}–${d.roles.at(-1).year}`]], AL.people);

// ---------- draw + redraw ----------------------------------------------------------------
function drawAll() {
  for (const d of [drawRarity, drawLetters, drawField, drawPrize, drawMap, drawShift, drawAlumni]) {
    try { d(); } catch (err) { console.error(`${d.name} failed`, err); }
  }
}
drawAll();
renderGoogleMap($('.plot.map', mapEl), M.cities.filter((c) => c.lat != null)).then((ok) => { googleMap = ok; });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawAll);
new MutationObserver(drawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
let rz, lastW = innerWidth;
addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(drawAll, 150); });

const game = initGame({ words, champions });
$('#wall-words').addEventListener('click', (e) => {
  const b = e.target.closest('.chip[data-word]');
  if (!b) return;
  const [year, word] = b.dataset.word.split('|');
  game.load(+year, word);
  document.getElementById('game').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
