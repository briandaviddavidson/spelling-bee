# Build notes

## Goal and starting prompt

> "Use the data-story skill to build a story about Scripps National Spelling Bee champions and winning words."

This is the fourth project in a series of AI-built data stories (Time Person of the Year, Nobel, baby names). The goal was a deployable static site with verified sources, cached data, computed captions and one signature interactive. It was built with Claude in a single evening session on 2026-10-26.

## Time per phase (approximate)

| Phase | Time |
|---|---|
| Plan and source research (stopped for approval) | 10 min |
| Source extraction and reconciliation | 20 min |
| Transform, enrichment, quality report | 20 min |
| Findings and spot checks | 10 min |
| Charts and game, including render-and-inspect passes | 30 min |
| Docs | 10 min |

## What the AI got wrong, and how it was caught

1. **Trusting one source would have shipped three wrong words.** Wikipedia gives 1931 as "foulard" and 1949 as "onerous", and swaps the 2015 co-champions' words. Pulling the Bee's own history pages as a second source surfaced all three as disagreements, and the official per-year pages settled them ("fracas", "dulcimer", and Vanya Shivashankar → nunatak). See `data/raw/resolutions.tsv`.
2. **A summarizer mislabeled a year.** One extraction of the Bee's milestones page put Kerry Close's "Ursprache" in 2004. Both champion lists said 2006, and the official 2006 page confirmed it. The lesson is that extracted text needs a second source too.
3. **The plan promised an etymology chart that the data couldn't support.** The offline etymology database knew only about a third of the words, and live Wiktionary lookups failed on too many pages. Rather than fill gaps from memory, origin was dropped from the charts, kept only in the game where it's known, and listed as a limitation. Sponsor region and sponsor type replaced it as the decade-composition charts.
4. **A hand-typed number crept into a title.** "Newspapers sponsored every champion for 70 years" was written before the number was computed. The data says 1925–1997, which is 73 calendar years. The title is now rendered from `findings.json`.
5. **Casing.** The decade pages capitalize "Chihuahua" and "Murraya", but the official 1967 per-year page uses lowercase. The site keeps Wikipedia's casing and logs every difference instead of silently picking one.
6. **Rendering bugs found only by looking.** A stacked-bar tooltip threw an error that blanked three charts. The fix was to isolate each chart so one failure can't take down the others. Overlapping labels on the two 15-letter words were also caught in screenshots, not in code review.

## Key decisions and trade-offs

- **Snapshots plus a verifying fetch.** The cloud build couldn't reach Wikipedia or spellingbee.com, so vetted TSV snapshots are the source of truth. `fetch-data` re-downloads both sources and reports differences rather than overwriting, because a silent parser change shouldn't be able to alter the published data.
- **Sponsor location, labeled honestly** (version 1). It was the only location available for every champion, so the map caption said so. Version 2 replaced it with real hometowns from the official year pages.
- **No inferred demographics.** Gender and ethnicity are never inferred from names. The data has no sourced fields for them, so the site doesn't chart them.
- **Rarity uses modern frequency.** `wordfreq` measures today's English, so "vanished from everyday English" is phrased as a statement about today, not about each word's own era.
- **SVG map by default, Google Maps when keyed.** The default SVG map works on any static host with no key. Adding a Maps key and Map ID swaps in an interactive Google map with Advanced Markers.
- **Speech synthesis, not audio files.** The game ships no recordings. The browser reads each word aloud, and the page notes that the browser's voice may differ from the Bee's pronouncer.

## Version 2 (2026-11-06): Bee-adjacent redesign and new charts

**Prompt:** "Let's update this with the Scripps National Spelling Bee branding. Let's also think about using some different charts. What else could you show?"

**Branding.** The official logo and identity weren't used, because an unofficial site styled as the Bee could be mistaken for the Bee itself. Brian agreed, and the design instead borrows from the competition: a navy stage, honey-gold letter tiles spelling the latest winning word, contestant-style placards carrying each section's headline number, and a "pronouncer's card" game with the questions spellers really ask and a synthesized bell.

**New data.** Every one of the 98 official year pages was read for speller count, prize, venue, pronouncers, judges and the champion's hometown. CPI-U annual averages were added for inflation adjustment. Coordinates for small towns and venues came from the Wikipedia API, which the linked Mac could reach.

**New charts.** Word wall, letter fingerprint, field size, real prize value, hometown map, region and newspaper small multiples, and the champions-as-officials timeline. The word-length chart (weak finding) and age histogram (now a single stat) were cut.

| Phase | Time |
|---|---|
| Proposal and data-availability check | 5 min |
| Reading 98 year pages, CPI, coordinates | 25 min |
| Pipeline, findings, quality report | 20 min |
| Redesign, charts, render-and-inspect passes | 35 min |
| Docs | 10 min |

### What went wrong in version 2, and how it was caught

1. **An extraction silently dropped a co-champion.** The first read of the 2015 page returned only Gokul Venkatachalam. A row-count check (111 champions, 98 Bees) caught the gap, and a targeted re-read of the page added Vanya Shivashankar. The transform now fails loudly if any champion has no year-page row.
2. **The rate limit.** Fetching a dozen year pages at once triggered the site's rate limit on 2008. That page was retried on its own.
3. **The city ranking still used sponsor cities.** After the switch to hometowns, the top city was still Denver (a newspaper town) because one `groupBy` still read the sponsor field. The top-cities list (Akron, Des Moines) gave it away; Dallas is the real leader by hometown.
4. **A hand-typed claim.** The map caption said "every Bee but one was held in or next to Washington" before it was computed. It's now derived from the venue table (the one exception is 2021, in Orlando).
5. **A pronoun inferred from a name.** A note about the 1966 champion's unmappable hometown used "he". It was rewritten without a pronoun, since the data has no sourced gender field.
6. **Rendering bugs found by looking.** The alumni timeline was blank because a `cell` mark needs a band scale. Several labels used per-datum text anchors, which Plot doesn't support, and rendered at `NaN`. A phone placard wrapped "35" onto two lines. All were caught in screenshots at desktop and phone widths, in light and dark.
7. **An idea that didn't fit the data.** The idea of mapping every speller's hometown didn't work: the year pages list the full field by name only. An arc map from hometowns to venues was considered and dropped, because every venue but one is in the Washington area, so the arcs would all converge on one point.

### Decisions in version 2

- **Real dollars use the latest final CPI year.** The current year's index is an estimate, so it isn't used as the base.
- **The letter baseline is vocabulary, not running text.** Each of the 50,000 most common words counts once, so "the" and "and" don't dominate. Rare letters (fewer than 10 uses) are drawn faded and never called out.
- **"Champions as officials" is a strict name match**, counting only service after the winning year.

## Version 2.1 (2026-11-06): pronouncer's card

**Prompt:** "Can you add a 'use it in a sentence' button... is there a way to use a voice that can better pronounce the word?"

- **Sentences and definitions.** Each of the 108 words has a short definition and an original example sentence (data/raw/word_notes.tsv). Meanings came from Open English WordNet for 70 words; the other 38 are too rare for WordNet, so their meanings were checked on Merriam-Webster or Wiktionary and paraphrased, never copied. Copying dictionary or Bee example sentences was ruled out on copyright grounds. On screen, the word is blanked out of the sentence and definition (including plurals and accented forms) so the text doesn't give away the spelling; the full sentence shows after the answer.
- **Voice.** The robotic sound came from the browser's default voice and a slow rate (0.72). The game now ranks every voice the device offers, prefers cloud "Natural"/"Neural", Google and Apple Enhanced/Premium voices, drops the macOS novelty voices, speaks at 0.85, and adds a Voice menu that remembers the choice on that device.
- **What wasn't possible.** Human pronunciation recordings from Wikimedia Commons, and cloud text-to-speech, were both out of reach from this environment's network. A build-time text-to-speech step is the upgrade path; it needs Brian's API key.
- **Caught in testing.** The first blanking rule would have left "sycophants" visible in its sentence; matching the word plus trailing letters fixed plurals.
