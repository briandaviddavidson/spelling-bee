# Sources

First retrieved 2026-10-26; year pages, CPI, hometown and venue coordinates added 2026-11-06. There is no official Spelling Bee API.

| Source | What it provides | URL | Terms |
|---|---|---|---|
| Wikipedia, *List of Scripps National Spelling Bee champions* | Backbone: edition, year, competition-ending word, champion, sponsor, sponsor location (111 rows, 1925–2026). Re-verified against the live page on 2026-11-06. | https://en.wikipedia.org/wiki/List_of_Scripps_National_Spelling_Bee_champions | CC BY-SA 4.0 |
| Scripps National Spelling Bee history site, decade champion pages | Champion age; independent cross-check of each word and sponsor (1925–2024) | https://history.spellingbee.com/1920s-champions/ … /2020s-champions/ | © E.W. Scripps; facts used, no text, logos or images reproduced |
| Same site, per-year pages (all 98 Bees) | Number of spellers, champion's prize, venue, pronouncers, judges, champion's hometown (data/raw/official_years.tsv); tie-breaker for word disagreements | https://history.spellingbee.com/year/YYYY/ | as above |
| Wikipedia, *Scripps National Spelling Bee* | Cancelled years (1943–45, 2020), 2021 format change, spell-off rules | https://en.wikipedia.org/wiki/Scripps_National_Spelling_Bee | CC BY-SA 4.0 |
| News coverage (2025, 2026) | Ages of Faizan Zaki (13) and Shrey Parikh (14); 2026 spell-off | https://www.mvariety.com/?p=12469 · https://www.wbtv.com/2026/05/29/14-year-old-boy-battles-nerves-dominates-spell-off-win-national-spelling-bee/ | facts only |
| Federal Reserve Bank of Minneapolis, *Consumer Price Index, 1913–* | CPI-U annual averages for inflation adjustment (data/raw/cpi_u_annual.tsv); latest year marked as an estimate and not used as the base | https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1913- | public data (BLS CPI-U) |
| `wordfreq` (Python, offline) | Modern English word frequency (Zipf scale); 50,000-word vocabulary for the letter baseline | https://github.com/rspeer/wordfreq | Apache 2.0 code; CC BY-SA 4.0 data |
| `ety` / Etymological Wordnet (offline) | Language of origin, where known | https://github.com/jmsv/ety-python | MIT; data CC BY-SA 3.0 (de Melo 2014) |
| Wiktionary | Hand-checked etymology overrides (data/raw/etymology_overrides.tsv); meanings for smaragdine, esquamulose, ratoon | https://en.wiktionary.org | CC BY-SA 4.0 |
| Open English WordNet 2024 (offline, via the `wn` package) | Word meanings for 70 of the 108 game definitions (paraphrased) | https://github.com/globalwordnet/english-wordnet | CC BY 4.0 |
| Merriam-Webster | Meanings checked for 35 rare words not in WordNet; definitions paraphrased, no text copied | https://www.merriam-webster.com | facts only |
| Original writing | All 108 example sentences in data/raw/word_notes.tsv were written for this site | — | — |
| `all-the-cities` (GeoNames, offline) | Coordinates for most hometowns and sponsor cities | https://www.npmjs.com/package/all-the-cities | MIT; GeoNames CC BY 4.0 |
| Wikipedia coordinates (MediaWiki API) | Small-town hometowns missing from GeoNames (data/raw/hometown_coords.tsv) and venue locations (data/raw/venues.tsv) | https://en.wikipedia.org/w/api.php | CC BY-SA 4.0 |
| Historical Marker Database | Approximate location of the National Press Club auditorium (1941–51) | https://www.hmdb.org/m.asp?m=6586 | facts only |
| `us-atlas` | U.S. state boundaries | https://github.com/topojson/us-atlas | ISC; Census Bureau cartographic boundaries |

## How the snapshots were made

The cloud build environment, and the sandbox on the linked Mac, could not reach
spellingbee.com, so `data/raw/official_champions.tsv` and
`data/raw/official_years.tsv` were extracted page by page with a web-reading tool and
reconciled field by field (see `data/quality-report.md`). Wikipedia was reachable
from the Mac, so the champions snapshot and the small-town and venue coordinates were
pulled from its API directly.

`npm run fetch-data` downloads both sources, caches the responses in
`data/raw/http/`, and writes `fetch-report.md` listing any differences from the
snapshots (words, speller counts, prizes) and any new Bee year. It never overwrites
the snapshots.
