// npm run report -> data/quality-report.md (run after transform + enrich)
import fs from 'node:fs';
import path from 'node:path';
import { readTsv } from './lib.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const qa = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/cache/qa-transform.json'), 'utf8'));
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/processed/words.json'), 'utf8'));
const champions = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/processed/champions.json'), 'utf8'));
const spot = readTsv(path.join(ROOT, 'data/raw/spot_checks.tsv'));
const list = (xs, empty = '- none') => (xs.length ? xs.map((x) => `- ${x}`) : [empty]);
const unknownOrigin = words.filter((w) => w.origin === 'Unknown').map((w) => w.word);
const byType = champions.reduce((m, c) => ((m[c.sponsor_type] = (m[c.sponsor_type] ?? 0) + 1), m), {});

const md = [
  '# Data quality report', '',
  `Generated ${new Date().toISOString().slice(0, 10)} from data/raw/*.tsv. ${champions.length} champion rows, ${words.length} words.`, '',
  '## Source disagreements (Wikipedia vs. official history site)', '', ...list(qa.disagreements), '',
  '## Resolutions applied (data/raw/resolutions.tsv)', '', ...list(qa.resolved), '',
  '## Unmatched rows', '', ...list(qa.unmatched), '',
  '## Geocoding failures', '', ...list(qa.geocode), '',
  '## Missing fields', '', ...list(qa.missing), '',
  '## Other notes', '', ...list(qa.notes), '',
  '## Spot check against official per-year pages', '',
  '| Year | Champion | Checked | Result |', '|---|---|---|---|',
  ...spot.map((s) => `| ${s.year} | ${s.champion} | ${s.field_checked} | ${s.result} ([source](${s.source_url})) |`), '',
  '## Known limitations', '',
  '- **Hometowns now come from the official year pages.** The map and region chart use them. In ' + champions.filter((c) => c.hometown && c.home_city !== c.city).length + ' of ' + champions.length + ' cases the hometown differs from the sponsor’s city. The 1966 hometown, “Clear Creek, Texas”, is a school-district area rather than a town, so it is left unmapped rather than guessed.',
  '- **Year-page extraction.** Field size, prize, venue, pronouncers, judges and hometown were read from each of the ' + new Set(champions.map((c) => c.year)).size + ' year pages with a web-reading tool (data/raw/official_years.tsv). The first pass omitted one 2015 co-champion; a targeted re-read filled it, and the transform now fails loudly if any champion lacks a year-page row.',
  '- **Prize special cases.** 1925 was paid “in gold pieces” ($500). 1946 was “$500 in war bonds plus a $150 cash prize”, counted as $650 at face value. Real values use CPI-U annual averages in ' + JSON.parse(fs.readFileSync(path.join(ROOT, 'data/processed/bees.json'), 'utf8'))[0].cpi_base_year + ' dollars; the latest year’s index is an estimate, so it is not used as the base.',
  '- **Venue coordinates** (data/raw/venues.tsv) come from Wikipedia, except the National Press Club auditorium (1941–51), placed at the Club’s historical marker about a block away because the building has no published coordinates. “National Museum Auditorium” (1925–40) is read as the museum building now called the National Museum of Natural History.',
  '- **Champions as officials** are matched by first and last name between the judges/pronouncers lists and the champions list, and only count service after the person’s winning year. Jacques Bailly’s 1991–2002 years as associate pronouncer count as pronouncer years.',
  '- **Letter fingerprint baseline** is the 50,000 most common words in wordfreq, each counted once. Letters used fewer than 10 times in winning words (' + JSON.parse(fs.readFileSync(path.join(ROOT, 'data/processed/letters.json'), 'utf8')).filter((l) => l.winning_count > 0 && l.winning_count < 10).map((l) => l.letter.toUpperCase()).join(', ') + ') are drawn faded and not called out.',
  '- **Sponsor location** (from Wikipedia) is kept in the data but now used only for sponsor-type analysis; every geographic chart uses hometowns.',
  `- **Language of origin is incomplete.** ${words.length - unknownOrigin.length} of ${words.length} words have an origin, from the offline Etymological Wordnet plus ${readTsv(path.join(ROOT, 'data/raw/etymology_overrides.tsv')).length} Wiktionary-cited overrides. The rest are left as “Unknown” rather than guessed, so origin appears only in the interactive and is not charted. Unknown: ${unknownOrigin.join(', ')}.`,
  '- **Word rarity uses modern frequency.** `wordfreq` reflects 2010s–2020s English text, so an older word may have been more common in its own day. The caption says “in today’s English.”',
  `- **Sponsor type is a manual classification** (data/raw/sponsor_types.tsv): ${Object.entries(byType).map(([t, n]) => `${t} ${n}`).join(', ')}. Houston Public Media (public radio/TV) is counted as a broadcaster, not a newspaper.`,
  '- **Ages for 2025 and 2026** come from news coverage because the official history site’s decade pages did not yet list those champions (data/raw/supplemental.tsv).',
  '- **Snapshot provenance.** Neither the cloud build environment nor the linked Mac’s sandbox could reach spellingbee.com, so the official snapshots were extracted with a web-reading tool and reconciled field by field. Wikipedia was reachable from the Mac: all 111 snapshot rows matched the live page on 2026-11-06. `npm run fetch-data` re-downloads both sources and reports any differences, including speller counts and prizes; run it from a normal network connection to confirm.',
];
fs.writeFileSync(path.join(ROOT, 'data/quality-report.md'), md.join('\n') + '\n');
console.log('wrote data/quality-report.md');
