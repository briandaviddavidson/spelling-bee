# Spelled to Victory

A data story about a century of Scripps National Spelling Bee champions and the words that won it, from 1925 to the latest Bee. It's a static site with eight story sections and a "spell the winner" game.

**What the data shows**
- **Every winning word**, laid out decade by decade. Tap one to try spelling it.
- **The words left everyday English behind.** More than half of the winners since 2000 don't appear in a large sample of modern English at all.
- **No winning word has ever contained a J or a W.** U, C and H are heavily overrepresented, the fingerprint of Latin, Greek and French spellings.
- **The field grew from 9 spellers to 567**, with a one-year jump in 2018 after a rule change.
- **The prize lost most of its value for 60 years.** The 1926 prize was worth about $18,000 in today's money; by 1986 the winner's $1,000 was worth under $3,000.
- **Texas leads all states** for champions' hometowns.
- **The Bee moved south, and the newspapers left.** Newspapers sponsored every champion through 1997 and none since 2017.
- **Spell the winner.** The game reads each word aloud and answers the questions spellers ask: definition, use it in a sentence, language of origin, year and letter count. It picks the most natural English voice on your device, and you can switch voices.
- **The Bee is run by its champions.** Eight former winners have come back as judges or pronouncers, including 1980 champion Jacques Bailly, a pronouncer since 1991.

Every caption is rendered from `data/findings.json`; none is typed by hand.

The design borrows from the competition itself (contestant placards, letter tiles, the pronouncer's card and bell) without using the Scripps National Spelling Bee's logo or official identity. The site is independent and not affiliated with Scripps.

## Run it

```bash
npm install
pip install -r requirements.txt   # wordfreq, ety (offline word enrichment)
npm run dev                       # local preview
npm run build                     # data pipeline + static site in dist/
```

`dist/` deploys to any static host (GitHub Pages, Netlify, Cloud Storage, Firebase Hosting).

## Refresh the data

```bash
npm run fetch-data   # re-download Wikipedia + history.spellingbee.com; writes data/raw/http/fetch-report.md
npm run data         # transform → enrich → quality report → findings
```

`fetch-data` is cached and idempotent; add `--force` to re-download. It detects the latest Bee year automatically and reports differences in words, speller counts and prizes, but it does **not** overwrite the vetted snapshots in `data/raw/*.tsv`.

After a new Bee:
1. Add the winner to `wikipedia_list.tsv`, and a definition and sentence for the word to `word_notes.tsv`.
2. Add a row for that year to `official_years.tsv` (spellers, prize, venue, hometown, officials).
3. Add the year's CPI to `cpi_u_annual.tsv`.
4. Run `npm run build`. The transform fails loudly if a champion has no year-page row.

| Step | Output |
|---|---|
| `transform` | adds the game's definitions and sentences from `data/raw/word_notes.tsv`; writes `data/processed/champions.json`, `words.json`, `years.json`, `bees.json`, `alumni.json` |
| `enrich` | adds word frequency and language of origin; writes `letters.json` (cached in `data/cache/`) |
| `report` | `data/quality-report.md` |
| `findings` | `data/findings.json` |

## Environment variables (optional)

Copy `.env.example` to `.env`. Without these, the site draws its own SVG map.

| Variable | Purpose |
|---|---|
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps JavaScript API key for the interactive hometown map. It's a browser key, so **restrict it by HTTP referrer**. |
| `VITE_GOOGLE_MAPS_MAP_ID` | A vector Map ID (required for Advanced Markers). |

## Sources

See [data/SOURCES.md](data/SOURCES.md). The main sources are:
- the Wikipedia champions list (CC BY-SA)
- the Bee's own history site, which supplied each year's speller count, prize, venue, officials and the champion's hometown
- CPI-U data from the Federal Reserve Bank of Minneapolis
- `wordfreq` and Etymological Wordnet

Known gaps and every resolved disagreement are in [data/quality-report.md](data/quality-report.md). The schema is in [data/SCHEMA.md](data/SCHEMA.md), and the build process is written up in [docs/BUILD_NOTES.md](docs/BUILD_NOTES.md).

## About the game's voice

Words are spoken by the browser's built-in speech voices, so quality depends on the device. The game ranks the available voices and picks the most natural English one by default. Edge's "Natural" voices, Chrome's Google voices and Apple's Enhanced or Premium voices sound far better than older system voices. On a Mac, better voices can be downloaded in the system's Spoken Content settings, and they then appear in the game's Voice menu.

For consistent, human-sounding audio on every device, the next step would be pre-generating MP3s at build time with a cloud text-to-speech service. That needs an API key and isn't set up yet.

## License

- **Code** (scripts and site source): [MIT](LICENSE).
- **Original writing, captions, charts and `data/findings.json`**: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Reuse with credit.
- **Underlying data**: not relicensed. It keeps the terms of its original sources, listed in [`data/SOURCES.md`](data/SOURCES.md). Data derived from Wikipedia stays under CC BY-SA 4.0.
