# KathaYatra

Open **KathaYatra.swiftpm/Resources/KathaYatra.html** to read locally. Keep the adjacent **texts** directory with the page. Choose **Browse by illustration** to open a painting and follow it into its story. On a Mac, open **KathaYatra.swiftpm** in Xcode, select an iPhone simulator and run.

## What the edition contains

- Ten illustrated stories in English, Hindi, Marathi and Nepali. Each includes a quiz, a reflection and source references. The interface, questions, epic translations and reference guides are in English.
- Twenty original AI paintings with a gallery and full-size viewer. They depict scenes from the retellings and are creative interpretations.
- Sixteen short reference guides and seven paths through stories, characters and traditions.
- The sixteen CSV files at the pinned dataset revision, searchable offline within each volume. Their 120,180 records have source-specific boundaries. Some rows contain multiple verses.
- An offline English Vishnu Purana with 126 chapter jumps, six books of Griffith’s Ramayana and the eighteen book files of Ganguli’s Mahabharata. Source coverage and transcription gaps apply to each edition.

## How content reaches the reader

```mermaid
flowchart LR
    CSV[Pinned source files] --> Import[Edition-specific importers]
    Import --> Volumes[Searchable offline volumes]
    Import --> Passages[Cited passages]
    Author[Scene text and quizzes] --> Build[Validate and build]
    Paint[Art, captions and scene IDs] --> Build
    Passages --> Build
    Build --> Reader[Stories, guides and visual gallery]
    Reader --> Volumes
    Reader --> iOS[iOS host]
    Reader --> Browser[Browser]
    Reader --> Journal[Device-local journal]
```

| Location | Editorial or engineering responsibility |
| --- | --- |
| content/lessons.json, story-pack.json | Stable story IDs, scenes, related characters, reflections and quiz answers |
| content/regional-stories.json, story-pack-regional.json | Marathi and Nepali scenes in matching sequence |
| content/art, illustrations.json | Local image assets, captions and scene associations |
| content/guides.json | Short readings, edition references and links |
| content/volumes.json, epics.json, wilson-pages.json | Source records, edition metadata and reader indexes |
| tools/import_samples.py, import_story_passages.py, import_library.py, import_epics.py | Source-specific extraction |
| ui/app.js, discovery.js, reading.js | Navigation, library, paths, media viewer, epic reader and reading progress |
| tools/build.py, browser_check.py | Pack validation and browser walkthrough |
| KathaYatra.swiftpm/App.swift | iOS reader host, narration, sharing and daily reminder |

Paths abbreviated in the table share the directory of the preceding full path.

## Add a story or painting

1. Pick a chapter in a named edition. Record its URL and identify which passages support the narrative. If an edition supplies only a chapter-level reference, use that level of precision.
2. Follow a record in story-pack.json. Assign a permanent ID, add English and Hindi scenes, then supply Marathi and Nepali scenes in story-pack-regional.json. Saved progress and character links depend on stable IDs.
3. Place the cover and scene JPEGs in content/art. Follow an existing illustration record to associate an image with its story and scene, with a caption and accessible description. Check the crop on a phone.
4. Add a question about the telling, an explanation, and a reflection. Review the chapter and translations with a subject reader. Add the reading to a path in ui/discovery.js when it fits.
5. Run `python tools/build.py` and `python tools/browser_check.py` from this directory. The latter uses Edge on Windows. Verify the new art in its scene and the gallery, reopen the source link, and check saved reading progress.

## Rebuild source volumes

Supply the sixteen CSVs from revision **b923557** to `python tools/import_library.py PATH_TO_CSV_DIRECTORY`. Use the same directory for import_samples.py and import_story_passages.py. The original file names and checksums are in content/volumes.json. The Shiva file has 1,539 rows all labelled Book 1 despite its filename. The Vishnu file contains repeated keys and merged passages. The Ganesha story therefore links to its separate chapter source. [Dataset and source terms](https://huggingface.co/datasets/dataspoof/Puranas-dataset/tree/b923557)

For the epic reader, give import_epics.py a directory containing Gutenberg ebook 24869 as katha-ramayan.txt and the pinned Mahabharata repository archive as katha-maha.zip. The reader preserves Griffith’s appendix in the accompanying full text. Ganguli’s transcription lists missing sections. [Griffith edition](https://www.gutenberg.org/ebooks/24869) · [Ganguli transcription](https://github.com/aasi-archive/mbh/tree/3b6591bd1d6e3b10998eb2f7e859e5edb75445d9)

The Wilson index uses one-based PDF pages and is specific to the included facsimile. Recheck chapter openings if replacing the PDF. Dataset reuse permissions and editorial review remain open before public distribution. [Wilson PDF](https://www.lakshminarayanlenasia.com/downloads/VishnuPurana.pdf)

## Complete Shiva Purana

From Learn, Library or Granth, open **Read the Shiva Purana**. The separate offline reader at **KathaYatra.swiftpm/Resources/texts/shiva/index.html** has 457 Sanskrit chapters. Rudra’s five khandas and Vayaviya’s two parts retain their own numbering. Search English chapter titles or jump by samhita. Each page links its Sanskrit revision and the corresponding online English translation. The seven prefatory Mahatmya readings in the English edition appear separately as online links.

To rebuild, run `python tools/fetch_shiva.py CACHE_DIRECTORY` and save the Wisdom Library English contents page as a local HTML file. Run `python tools/import_shiva.py CACHE_DIRECTORY ENGLISH_CONTENTS_HTML`. The importer checks each expected section and chapter number against both editions. For an identical rebuild, retain the download cache. Each generated page identifies its source revision and contributor history. Website navigation, contributor notes and source-site illustrations are excluded from the reading text. The reader includes seven thematic paintings, five newly generated for this edition.

[Sanskrit Wikisource](https://sa.wikisource.org/wiki/शिवपुराणम्) · [English contents](https://www.wisdomlib.org/hinduism/book/shiva-purana-english)
