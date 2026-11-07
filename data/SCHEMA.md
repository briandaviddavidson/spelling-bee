# Schema

## data/processed/champions.json — one row per champion (111)

| Field | Type | Notes |
|---|---|---|
| year | int | Bee year |
| edition | int | Official edition number (drifts from year after the 1943–45 and 2020 gaps) |
| decade | int | e.g. 1950 |
| name | string | As listed on Wikipedia |
| name_official | string\|null | As listed by the Bee (e.g. "Katharine Close" for "Kerry Close") |
| age | int | From the official history site; 2025–26 from news coverage |
| age_source | "official"\|"news" | |
| sponsor | string | |
| city, region | string | **Sponsor's** location, not necessarily the champion's hometown |
| country | string | United States, Jamaica, or "Puerto Rico (US territory)" |
| state | string\|null | USPS code; null outside the 50 states |
| census_region | string | Northeast, Midwest, South, West, or "Outside the 50 states" |
| sponsor_type | string | newspaper, library/school, tourism/sports body, civic group, regional bee, broadcaster, business |
| lat, lon | number | Sponsor city (GeoNames) |
| word | string | Competition-ending word, Wikipedia casing |
| joint | bool | Co-champion year |
| spell_off | bool | Decided by a spell-off (2022, 2026) |
| hometown | string | Champion's hometown as written on the official year page |
| home_city, home_region, home_state | string | Hometown split; USPS code null outside the 50 states |
| home_census_region | string | Census region of the hometown (used by the region chart) |
| home_lat, home_lon | number\|null | Hometown coordinates; null for 1966 ("Clear Creek, Texas") |
| miles_to_venue | int\|null | Great-circle miles from hometown to that year's venue |

## data/processed/words.json — one row per competition-ending word (108)

Co-champions who spelled the same word (1950, 1957, 1962) share one row; in 2014–2016 and 2019 each co-champion had their own word.

| Field | Notes |
|---|---|
| year, decade, word | |
| letters | Letters only, accents folded (é → e) |
| champions | Names of everyone who won with it |
| zipf | wordfreq Zipf frequency in modern English (0 = not found) |
| origin | Language family, or "Unknown" (never guessed) |
| origin_raw, origin_source | What the source said and which source |
| part_of_speech, definition, sentence, meaning_source | Pronouncer's-card notes from data/raw/word_notes.tsv: a paraphrased definition and an original example sentence |

## data/processed/bees.json — one row per Bee held (98)

| Field | Notes |
|---|---|
| year, champions, spell_off, note | |
| spellers | Number of spellers, from the official year page |
| prize_text | Champion's prize as written ("$500 in gold pieces") |
| prize_usd | Parsed dollars; 1946 = $650 ($500 war bonds at face value + $150 cash) |
| prize_real, cpi_base_year | Prize in base-year dollars using CPI-U annual averages; base = latest non-estimate year |
| venue, venue_full, venue_city, venue_lat, venue_lon | Venue name, as written, and coordinates from data/raw/venues.tsv |
| pronouncers, judges | Lists as written on the year page |

## data/processed/alumni.json — one row per champion who later served as an official (8)

`name`, `champion_year`, `word`, `roles` (a list of `{year, role}` where role is `judge` or `pronouncer`). Matched by first and last name; only service after the winning year counts.

## data/processed/letters.json — one row per letter (26)

`letter`, `winning_count`, `winning_share`, `baseline_share` (share in the 50,000 most common English words, each counted once), `ratio` (winning ÷ baseline).

## data/processed/years.json — one row per calendar year, 1925 to latest

`held`, `reason_not_held` (World War II 1943–45; COVID-19 2020), `champions`, `spell_off`, `note`.

## Special cases handled

- **No Bee:** 1943, 1944, 1945, 2020. These are kept as rows in years.json, not dropped.
- **Co-champions:** 1950, 1957, 1962, 2014, 2015, 2016 (two each) and 2019 (eight).
- **Spell-offs:** 2022, 2026.
- **Outside the 50 states:** 1975 (San Juan, Puerto Rico), 1998 (Kingston, Jamaica).
- **Repeat word:** "eczema" won in 1936 and 1965.
- **Accents and capitals:** "éclaircissement" is counted as 15 letters. Proper-noun words (Purim, Laodicean, Ursprache, Feldenkrais) keep their capitals.
- **Source conflicts:** resolved in data/raw/resolutions.tsv, each with a citation.
- **Hometown vs. sponsor:** 62 champions' hometowns differ from their sponsor's city. Geographic charts use hometowns.
- **Prize forms:** 1925 paid in gold pieces; 1946 paid partly in war bonds.
- **Venue moves:** Washington, D.C. (eight venues, 1925–2010), National Harbor, Maryland (2011–19, 2022–25), Orlando, Florida (2021), back to Washington, D.C. (2026).
