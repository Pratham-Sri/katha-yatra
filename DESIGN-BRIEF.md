# KathaYatra design agent brief

Design a responsive scripture-reading website for people exploring Hindu scripture. Deliver a high-fidelity homepage, scripture library, reader, illustrated story experience and personal journal, plus a reusable design system and clickable prototype. The main success condition is finding a desired reading, recognizing its edition and language, and returning to it later.

## Readers and tasks

- A returning phone reader wants to resume a particular chapter of Parvati Khanda in one action.
- A reader who knows a title or episode might type Shiv Puran, शिवपुराण, Sati, or column of fire. Let them identify the correct result from its scripture, division, chapter and language.
- A beginner knows Ganesha and wants a short illustrated story. Let them read immediately, change language, then follow a source reference. Explain technical terms at their point of use.

## Content and boundaries

Design for the seven samhitas and 457 Sanskrit chapters of the Shiva Purana, with links to an online English translation. The collection also has 16 Sanskrit source volumes with varying coverage, the Wilson English Vishnu Purana PDF, English Ramayana and Mahabharata editions, ten illustrated stories, quizzes, source guides and character profiles. Stories support English, Hindi, Marathi and Nepali. Label language per edition. Distinguish scripture, edition, language and format. Use actual titles and existing paintings from the repository. Keep monetization, subscriptions and mandatory accounts outside the design.

## Architecture

Home supports discovery and resume. Scriptures contains original texts and translations. Stories contains illustrated lessons. Explore connects guides, festivals, figures and paintings. My journey holds completed lessons, bookmarks and last reading. Map these to /, /granth, /learn, /library and /journey. Retain deep links to individual chapters. Design both title search and hierarchical browsing. On Back, restore the earlier query, position and expanded division. Show a route back to the book on every chapter.

## Required layouts

1. **First-visit homepage.** Use a compact header and the existing Mount Kailash painting. Headline: “The scripture library.” Place labelled search in the first viewport. Show four named book entrances with language and format: Shiva Purana, Vishnu Purana, Ramayana and Mahabharata. Follow with a short-story starting section. At 390 px keep image height compact enough to leave search visible.
2. **Returning homepage.** Put Continue reading near the top, naming the text, division and chapter. Preserve access to search. Design the first-visit, returning and local-storage-unavailable variants.
3. **Search.** Specify exact matches, spelling variants, diacritics, Devanagari, multiple editions, keyboard navigation, clear query, loading, no results and Back behavior. Label every chapter result with its hierarchy. Keep suggestions subordinate to results.
4. **Scripture shelf.** Expose edition language, format and coverage before opening. Design a one-handed path through Shiva Purana → Rudra Samhita → Parvati Khanda → chapter. Use expandable groups, a chapter picker and visible current position.
5. **Chapter reader.** Show breadcrumbs, edition, division, chapter title and reading language. Position contents, previous and next actions predictably. Preserve verse breaks and give Sanskrit generous line height. Label the external English translation and the English PDF. Provide source revision and contributor history without distracting from reading.
6. **Illustrated story.** Design cover, opening context, language selector, scenes, paintings, reflection, quiz and source. Show a wrong answer with retry and a correct answer with explanation. Let reading completion and quiz completion be separate actions.
7. **Explore.** Design character index, gallery and linked reference pages. Every picture or person has a path into relevant reading. Include captions, accessible image descriptions and AI art credit.
8. **My journey.** Put last reading first, followed by bookmarks and completed lessons. Include a useful empty state linking to actual stories. Show that progress belongs to the current device. Avoid streak penalties or interruptive prompts.

## Visual system

Use warm paper #FBF7EF, primary ink #28243F, deep forest #253A34 for the homepage feature, terracotta #81421F for links, pale sandstone #F4ECDA for resume and muted line #D6C9B6 for dividers. Reserve gold for art or small accents. Check text contrast in each state. Define default, hover, active, pressed, focused and disabled variants.

Use Spectral for editorial headings, Source Sans 3 for controls and Noto Serif Devanagari or a tested equivalent for Sanskrit. Specify local fallbacks. Test conjuncts, matras, verse marks and mixed scripts. Start with body text of 17–19 px and Sanskrit of 21–24 px. Keep prose near 60–72 characters per line. Use spacing increments of 4, 8, 12, 16, 24, 32, 48 and 64 px. Use original Indian-miniature-inspired assets with separate crop rules for banners, cards and reading illustrations. Preserve faces at narrow widths. Keep ornamentation away from control labels.

## Responsive and accessible behavior

Deliver 390 px mobile, 768 px tablet and 1440 px desktop frames. Test 320 px, 200% zoom, long chapter names and enlarged Devanagari. Prioritize search, resume and contents on mobile. On desktop give orientation controls their own space while bounding the reading column. Specify keyboard sequence, visible focus, skip navigation, heading hierarchy, live result counts, reduced motion, labelled controls, and touch targets of at least 44 × 44 px where practical. Distinguish links by more than color. Include blocked storage, failed image, unavailable external translation and empty journal states.

## Handoff and evaluation

Deliver a sitemap, responsive wireframes, polished screens, components with variants, design tokens, example copy, prototype and route-to-component handoff. Annotate local state, refresh and Back behavior, and distinguish current capabilities from proposed engineering or editorial work.

Demonstrate (1) searching “column of fire” and opening its Sanskrit chapter; (2) browsing Rudra → Parvati and returning to the same division; (3) reading two English Ramayana sections then resuming the second from Home; (4) opening Ganesha’s story in Hindi, bookmarking it and retrieving it in My journey; (5) recovering from an empty search by browsing an available edition.

Provide a usability test script and success criteria. Compare time to intended chapter, wrong turns, correct language/format expectations and next-visit resume with the previous homepage. Treat improved retention as a hypothesis until tested with returning readers.
