# Data quality report

Generated 2026-11-07 from data/raw/*.tsv. 111 champion rows, 108 words.

## Source disagreements (Wikipedia vs. official history site)

- 1931 Ward Randall: Wikipedia “foulard” vs official “fracas”
- 1949 Kim Calvin: Wikipedia “onerous” vs official “dulcimer”
- 2015 Vanya Shivashankar: Wikipedia “scherenschnitte” vs official “nunatak”
- 2015 Gokul Venkatachalam: Wikipedia “nunatak” vs official “scherenschnitte”

## Resolutions applied (data/raw/resolutions.tsv)

- 1931 Ward Randall: word → “fracas”. Wikipedia lists "foulard"; the Bee's official 1931 page says Randall won by spelling "fracas". (https://history.spellingbee.com/year/1931/)
- 1949 Kim Calvin: word → “dulcimer”. Wikipedia lists "onerous"; the Bee's official 1949 page says Calvin won by spelling "dulcimer". (https://history.spellingbee.com/year/1949/)
- 2001 Sean Conley: city → “Aitkin”. Wikipedia spells the town "Aitken"; the sponsor (Aitkin Independent Age) and GeoNames both use "Aitkin", Minnesota. (https://history.spellingbee.com/2000s-champions/)
- 2015 Vanya Shivashankar: word → “nunatak”. Wikipedia pairs Vanya Shivashankar with "scherenschnitte"; the official 2015 page credits her with "nunatak". (https://history.spellingbee.com/year/2015/)
- 2015 Gokul Venkatachalam: word → “scherenschnitte”. Wikipedia pairs Gokul Venkatachalam with "nunatak"; the official 2015 page credits him with "scherenschnitte". (https://history.spellingbee.com/year/2015/)
- 2019 Saketh Sundar: coords → “39.20638889,-76.94305556”. Clarksville, MD is not in the offline GeoNames city list; coordinates from its Wikipedia article. (https://en.wikipedia.org/wiki/Clarksville,_Maryland)

## Unmatched rows

- none

## Geocoding failures

- 1966 Robert A. Wake: hometown “Clear Creek, Texas” not found (left unmapped)

## Missing fields

- none

## Other notes

- 1967: casing differs — Wikipedia “chihuahua”, official decade page “Chihuahua” (kept Wikipedia)
- 2021: casing differs — Wikipedia “murraya”, official decade page “Murraya” (kept Wikipedia)
- Word won more than once: “eczema” (1936, 1965)
- 1926 Pauline Bell: hometown Clarkson, Kentucky differs from sponsor location Louisville, Kentucky
- 1927 Dean Lucas: hometown Congress, Ohio differs from sponsor location Akron, Ohio
- 1930 Helen Jensen: hometown Council Bluffs, Iowa differs from sponsor location Des Moines, Iowa
- 1932 Dorothy Greenwald: hometown Muscatine, Iowa differs from sponsor location Des Moines, Iowa
- 1933 Alma Roach: hometown Twinsburg, Ohio differs from sponsor location Akron, Ohio
- 1934 Sarah Wilson: hometown Gray, Maine differs from sponsor location Portland, Maine
- 1935 Clara Mohler: hometown Coventry, Ohio differs from sponsor location Akron, Ohio
- 1936 Jean Trowbridge: hometown Stuart, Iowa differs from sponsor location Des Moines, Iowa
- 1938 Marian Richardson: hometown Elizabeth, Indiana differs from sponsor location Louisville, Kentucky
- 1939 Elizabeth Ann Rice: hometown Auburn, Massachusetts differs from sponsor location Worcester, Massachusetts
- 1940 Laurel Kuykendall: hometown Cookeville, Tennessee differs from sponsor location Knoxville, Tennessee
- 1946 John McKinney: hometown Woodbine, Iowa differs from sponsor location Des Moines, Iowa
- 1947 Mattie Lou Pollard: hometown Thomaston, Georgia differs from sponsor location Atlanta, Georgia
- 1948 Jean Chappelear: hometown Ravenna, Ohio differs from sponsor location Akron, Ohio
- 1950 Diana Reynard: hometown East Cleveland, Ohio differs from sponsor location Cleveland, Ohio
- 1950 Colquitt Dean: hometown College Park, Georgia differs from sponsor location Atlanta, Georgia
- 1952 Doris Ann Hall: hometown Hudson, North Carolina differs from sponsor location Winston-Salem, North Carolina
- 1955 Sandra Sloss: hometown Granite City, Illinois differs from sponsor location St. Louis, Missouri
- 1957 Dana Bennett: hometown Byers, Colorado differs from sponsor location Denver, Colorado
- 1957 Sandra Owen: hometown Navarre, Ohio differs from sponsor location Canton, Ohio
- 1958 Jolitta Schlehuber: hometown McPherson, Kansas differs from sponsor location Topeka, Kansas
- 1959 Joel Montgomery: hometown Byers, Colorado differs from sponsor location Denver, Colorado
- 1960 Henry Feldman: hometown Oak Ridge, Tennessee differs from sponsor location Knoxville, Tennessee
- 1962 Nettie Crawford: hometown Roswell, New Mexico differs from sponsor location El Paso, Texas
- 1962 Michael Day: hometown Hardin, Illinois differs from sponsor location St. Louis, Missouri
- 1963 Glen Van Slyke III: hometown Oak Ridge, Tennessee differs from sponsor location Knoxville, Tennessee
- 1964 William Kerek: hometown Cuyahoga Falls, Ohio differs from sponsor location Akron, Ohio
- 1966 Robert A. Wake: hometown Clear Creek, Texas differs from sponsor location Houston, Texas
- 1967 Jennifer Reinke: hometown Deshler, Nebraska differs from sponsor location Omaha, Nebraska
- 1968 Robert L. Walters: hometown Russell, Kansas differs from sponsor location Topeka, Kansas
- 1970 Libby Childress: hometown Mount Airy, North Carolina differs from sponsor location Winston-Salem, North Carolina
- 1971 Jonathan Knisely: hometown Mullica Hill, New Jersey differs from sponsor location Philadelphia, Pennsylvania
- 1972 Robin Kral: hometown Lamesa, Texas differs from sponsor location Lubbock, Texas
- 1974 Julie Ann Junkin: hometown Gordo, Alabama differs from sponsor location Birmingham, Alabama
- 1975 Hugh Tosteson García: hometown San Germán, Puerto Rico differs from sponsor location San Juan, Puerto Rico
- 1976 Tim Kneale: hometown Nedrow, New York differs from sponsor location Syracuse, New York
- 1977 John Paola: hometown Glenshaw, Pennsylvania differs from sponsor location Pittsburgh, Pennsylvania
- 1983 Blake Giddens: hometown Alamogordo, New Mexico differs from sponsor location El Paso, Texas
- 1984 Daniel Greenblatt: hometown Sterling, Virginia differs from sponsor location Leesburg, Virginia
- 1985 Balu Natarajan: hometown Bolingbrook, Illinois differs from sponsor location Chicago, Illinois
- 1986 Jon Pennington: hometown Shiremanstown, Pennsylvania differs from sponsor location Harrisburg, Pennsylvania
- 1987 Stephanie Petit: hometown Bethel Park, Pennsylvania differs from sponsor location Pittsburgh, Pennsylvania
- 1988 Rageshree Ramachandran: hometown Carmichael, California differs from sponsor location Sacramento, California
- 1989 Scott Isaacs: hometown Littleton, Colorado differs from sponsor location Denver, Colorado
- 1993 Geoff Hooper: hometown Arlington, Tennessee differs from sponsor location Memphis, Tennessee
- 1994 Ned G. Andrews: hometown Oliver Springs, Tennessee differs from sponsor location Knoxville, Tennessee
- 1995 Justin Tyler Carroll: hometown Wynne, Arkansas differs from sponsor location Memphis, Tennessee
- 1997 Rebecca Sealfon: hometown Brooklyn, New York differs from sponsor location New York City, New York
- 2000 George Thampy: hometown Maryland Heights, Missouri differs from sponsor location St. Louis, Missouri
- 2001 Sean Conley: hometown Shakopee, Minnesota differs from sponsor location Aitkin, Minnesota
- 2002 Pratyush Buddiga: hometown Colorado Springs, Colorado differs from sponsor location Denver, Colorado
- 2005 Anurag Kashyap: hometown Poway, California differs from sponsor location San Diego, California
- 2007 Evan O'Dorney: hometown Danville, California differs from sponsor location Walnut Creek, California
- 2010 Anamika Veeramani: hometown North Royalton, Ohio differs from sponsor location Cleveland, Ohio
- 2011 Sukanya Roy: hometown South Abington Township, Pennsylvania differs from sponsor location Wilkes-Barre, Pennsylvania
- 2013 Arvind Mahankali: hometown Bayside, New York differs from sponsor location New York City, New York
- 2014 Sriram J. Hathwar: hometown Painted Post, New York differs from sponsor location Corning, New York
- 2015 Gokul Venkatachalam: hometown Chesterfield, Missouri differs from sponsor location St. Louis, Missouri
- 2016 Jairam Hathwar: hometown Painted Post, New York differs from sponsor location Corning, New York
- 2019 Rohan Raja: hometown Dallas, Texas differs from sponsor location Irving, Texas
- 2024 Bruhat Soma: hometown Tampa, Florida differs from sponsor location St. Petersburg, Florida
- 2025 Faizan Zaki: hometown Dallas, Texas differs from sponsor location Allen, Texas
- Champions who returned as officials: Barrie Trinkle (1973), Katie Kerwin (1979), Jacques Bailly (1980), Blake Giddens (1983), Balu Natarajan (1985), George Thampy (2000), Sameer Mishra (2008), Kavya Shivashankar (2009)

## Spot check against official per-year pages

| Year | Champion | Checked | Result |
|---|---|---|---|
| 2006 | Katharine "Kerry" Close | age, sponsor, word | pass ([source](https://history.spellingbee.com/year/2006/)) |
| 2004 | David Tidmarsh | age, sponsor, word | pass ([source](https://history.spellingbee.com/year/2004/)) |
| 1998 | Jody-Anne Maxwell | age, sponsor, place, word | pass ([source](https://history.spellingbee.com/year/1998/)) |
| 1967 | Jennifer Reinke | age, sponsor, word | pass ([source](https://history.spellingbee.com/year/1967/)) |
| 1984 | Daniel Greenblatt | age, sponsor, word | pass ([source](https://history.spellingbee.com/year/1984/)) |
| 2016 | Jairam Hathwar & Nihar Janga | age, sponsor, word | pass ([source](https://history.spellingbee.com/year/2016/)) |
| 1985 | Balu Natarajan | spellers, prize, venue, hometown | pass ([source](https://history.spellingbee.com/year/1985/)) |
| 2018 | Karthik Nemmani | spellers, prize, venue, hometown | pass ([source](https://history.spellingbee.com/year/2018/)) |
| 2015 | Vanya Shivashankar | hometown, prize | pass ([source](https://history.spellingbee.com/year/2015/)) |
| all | all 111 Wikipedia rows | year, word, winner | pass ([source](https://en.wikipedia.org/wiki/List_of_Scripps_National_Spelling_Bee_champions)) |

## Known limitations

- **Hometowns now come from the official year pages.** The map and region chart use them. In 62 of 111 cases the hometown differs from the sponsor’s city. The 1966 hometown, “Clear Creek, Texas”, is a school-district area rather than a town, so it is left unmapped rather than guessed.
- **Year-page extraction.** Field size, prize, venue, pronouncers, judges and hometown were read from each of the 98 year pages with a web-reading tool (data/raw/official_years.tsv). The first pass omitted one 2015 co-champion; a targeted re-read filled it, and the transform now fails loudly if any champion lacks a year-page row.
- **Prize special cases.** 1925 was paid “in gold pieces” ($500). 1946 was “$500 in war bonds plus a $150 cash prize”, counted as $650 at face value. Real values use CPI-U annual averages in 2025 dollars; the latest year’s index is an estimate, so it is not used as the base.
- **Venue coordinates** (data/raw/venues.tsv) come from Wikipedia, except the National Press Club auditorium (1941–51), placed at the Club’s historical marker about a block away because the building has no published coordinates. “National Museum Auditorium” (1925–40) is read as the museum building now called the National Museum of Natural History.
- **Champions as officials** are matched by first and last name between the judges/pronouncers lists and the champions list, and only count service after the person’s winning year. Jacques Bailly’s 1991–2002 years as associate pronouncer count as pronouncer years.
- **Letter fingerprint baseline** is the 50,000 most common words in wordfreq, each counted once. Letters used fewer than 10 times in winning words (F, K, Q, V, X, Z) are drawn faded and not called out.
- **Sponsor location** (from Wikipedia) is kept in the data but now used only for sponsor-type analysis; every geographic chart uses hometowns.
- **Language of origin is incomplete.** 37 of 108 words have an origin, from the offline Etymological Wordnet plus 4 Wiktionary-cited overrides. The rest are left as “Unknown” rather than guessed, so origin appears only in the interactive and is not charted. Unknown: knack, luxuriance, sanitarium, canonical, initials, sacrilegious, chlorophyll, psychiatry, meticulosity, vignette, transept, crustaceology, schappe, catamaran, eudaemonic, esquamulose, sycophant, ratoon, chihuahua, abalone, interlocutory, shalloon, vouchsafe, hydrophyte, narcolepsy, maculature, elucubrate, Purim, luge, odontalgia, staphylococci, elegiacal, spoliator, fibranne, antipyretic, antediluvian, xanthosis, vivisepulture, euonym, chiaroscurist, logorrhea, demarche, succedaneum, prospicience, pococurante, autochthonous, appoggiatura, Ursprache, serrefine, Laodicean, stromuhr, cymotrichous, guetapens, knaidel, stichomythia, feuilleton, scherenschnitte, Feldenkrais, gesellschaft, marocain, auslaut, bougainvillea, aiguillette, pendeloque, palama, cernuous, odylic, murraya, moorhen, psammophile, bromocriptine.
- **Word rarity uses modern frequency.** `wordfreq` reflects 2010s–2020s English text, so an older word may have been more common in its own day. The caption says “in today’s English.”
- **Sponsor type is a manual classification** (data/raw/sponsor_types.tsv): newspaper 91, business 2, civic group 4, library/school 5, broadcaster 1, regional bee 2, tourism/sports body 6. Houston Public Media (public radio/TV) is counted as a broadcaster, not a newspaper.
- **Ages for 2025 and 2026** come from news coverage because the official history site’s decade pages did not yet list those champions (data/raw/supplemental.tsv).
- **Snapshot provenance.** Neither the cloud build environment nor the linked Mac’s sandbox could reach spellingbee.com, so the official snapshots were extracted with a web-reading tool and reconciled field by field. Wikipedia was reachable from the Mac: all 111 snapshot rows matched the live page on 2026-11-06. `npm run fetch-data` re-downloads both sources and reports any differences, including speller counts and prizes; run it from a normal network connection to confirm.
