# Reader experience and release path

A first-time reader can pick a painting, follow the story in a preferred language, inspect its sources and test their understanding. A returning reader can resume a scene or epic section from their device.

```mermaid
flowchart LR
    Gallery[Gallery or daily reading] --> Story[Read or listen]
    Story --> Evidence[Open source]
    Story --> Quiz[Recall and reflection]
    Quiz --> Journey[My journey]
    Story --> Figures[Connected characters]
    Figures --> Next[Related story]
    Journey --> Next
```

## KathaSagar feature comparison

The public KathaSagar library, story page, journal and iPhone listing informed the design. The public pages expose reader-facing behavior. Their private implementation and signed-in experience were not inspected. [Library](https://kathasagar.app/library/) · [Story](https://kathasagar.app/stories/shivas-pillar-of-fire/story/) · [Journal](https://kathasagar.app/you/) · [iPhone listing](https://apps.apple.com/us/app/katha-sagar-explore-hinduism/id6836873137)

| Reader need | Working prototype | Remaining scope |
| --- | --- | --- |
| Find a starting point | Searchable library, subjects, daily selection and seven paths | Expand topical and regional coverage |
| Understand a story | Four-language illustrated narratives, reading times, related figures, source references and quizzes | Native-speaker and scholarly review |
| Read the underlying work | Searchable Sanskrit volumes, Wilson chapter links, epic book and section readers | Check reuse permissions and gaps per edition |
| Explore connections | Character links, Dhruva family chart and a source-attribution exercise | Extend relationships and comparisons to more families |
| Ask about a teaching | Offline question search with linked source material | Open-ended retrieval and answer service |
| Share a passage | Story selection and illustrated PNG sharing | Public links that open the same content on another device |
| Return tomorrow | Scene resume, epic bookmarks, reading history, streak, calendar export and opt-in iOS notification code | Test reminders and resume on physical devices |
| Move to another device | Manual journal export and merge | Accounts and automatic sync |
| Update the library | Rebuildable content packs bundled with the app | Remote edition updates |

## Test the learning idea

Use the Dhruva comparison to test whether readers remember which teacher appears in which account. Show one group the side-by-side sources and the other the same sources plus the attribution exercise. Ask each group to name the teacher and identify their evidence a day later. This exercise and the illustrated source-linked gallery are features to test with readers. Their market exclusivity has not been established.

## Release sequence

1. Conduct short reading sessions on phones. Ask readers to retell an ending, identify the source and explain what a painting helped them understand.
2. Have editors check source alignment and all four story languages. Record clearance or substitute editions for which distribution permission is documented.
3. On macOS, build and sign the iOS package. Test offline navigation, PDF chapter jumps, VoiceOver, installed voices, sharing, notifications and relaunch persistence on iPhone and iPad.
4. Prepare the icon, support contact and privacy details, then distribute a TestFlight build for feedback.

## Finding and returning to a reading

The homepage offers a title search and four direct scripture entrances. **Scriptures** lists Sanskrit editions and English translations. **Stories** opens illustrated lessons. **Explore** contains guides, characters and paintings. **My journey** collects bookmarks, completed lessons and the last reading on this device.

Two findings informed the layout. Readers benefit from help at the moment they need it, so search shows examples in the field and first-time readers can open a short story immediately. Visible names, languages, and the last chapter reduce the work of remembering where to go. [Nielsen Norman Group on onboarding](https://www.nngroup.com/articles/onboarding-tutorials/) · [Recognition and recall](https://www.nngroup.com/articles/recognition-and-recall/)

To evaluate the design with readers, ask a newcomer to find the Shiva chapter on the column of fire and open an English epic section. Record time, wrong turns, and whether they needed help. On a second visit ask them to resume the exact chapter. Compare these tasks with the previous homepage before drawing conclusions about retention. Reading position is stored locally on the device.

## Entry paths and reading guidance

The intended discovery routes are a search result for a title or chapter, a link another reader shares, and a direct return on the same device. These are design scenarios; we have no live acquisition data. Descriptive page titles, previews and ordinary links give a visitor useful context before opening a page. A shared Gita chapter has its own URL, edition credit, position, contents and adjacent reading, so a newcomer can start there. Home offers an immediate short story, a specific-text search and one catalogue family at a time. The last reading sits above these choices for returning visitors. [Google Search Central](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) · [Nielsen Norman Group on orientation](https://www.nngroup.com/articles/navigation-you-are-here/)

Evaluate with three tasks: start an illustrated story from Home; arrive at Gita chapter 3 from a shared link and identify its source and next chapter; leave, return and recover the same chapter. Record completion, wrong turns and whether readers can predict the next action. Search traffic and long-term retention require a deployed site and actual reader observations.

## Engagement research and the source-comparison pilot

### What other products give a reader

| Reader task | Observed product behavior | Decision for KathaYatra |
| --- | --- | --- |
| Return to an unfinished narrative | Katha Sagar’s public journal organizes ongoing, half-read and saved material; its pillar story names the tradition, chapter range and reading time. These reduce the effort of re-entry and establish perspective. [Journal](https://kathasagar.app/you/) · [Story](https://kathasagar.app/stories/shivas-pillar-of-fire/story/) | Keep resume as the default. Give a returning learner an additional, specific question they personally chose to revisit. |
| Study an edition closely | IIT Kanpur offers chapter-level access, continuous Gita reading and commentary divisions. A specialist can enter by a known textual location. [Gita reader](https://heritage.iitk.ac.in/SBG) | Give beginners a question with two bounded passages, with direct routes back to each edition. Label an editorial note separately from a translation excerpt. |
| Relate material to an everyday concern | Bhagavad Gita For All presents shloka-level video explanations and practical life lessons. Its companion storefront offers situational quizzes. [Product](https://www.bhagavadgitaforall.com/) · [Companion](https://shop.bhagavadgitaforall.com/) | Invest first in experiences supported by our existing multi-scripture collection. A learner can compare Dhruva’s teachers in two tellings without a new media production pipeline. |

These observations concern public product pages. They establish available reader workflows. They do not establish competitors’ retention rates or prove feature exclusivity.

### Why invite recall after reading?

Roediger and Karpicke compared repeated study with recall practice for prose passages. Study performed better on an immediate test in one experiment, while recall practice improved delayed performance. Karpicke and Roediger separately demonstrated a delayed benefit with vocabulary learning. The prose experiment is more relevant here. Neither experiment tested devotional reading, our inter-review intervals, or whether people choose to revisit a website. [Prose experiment](https://journals.sagepub.com/doi/10.1111/j.1467-9280.2006.01693.x) · [Vocabulary experiment](https://pubmed.ncbi.nlm.nih.gov/18276894/)

The existing product could resume a location and score an immediate quiz. It gave little help answering a comparison question from memory later. The pilot adds three comparisons with source evidence, optional recall before revealing the answer, and a device-local review list. Practice tomorrow schedules one calendar day. Successful due reviews use 3, 7, then 14 days as provisional intervals. Early practice preserves the due date. Readers can remove a question at any time. The learner self-assesses; the app does not infer religious understanding from a click.

### How to tell whether it earns a return visit

Recruit both first-time and returning readers for a one-week opt-in pilot. Give two groups the same readings and source links. One group reads the ordinary pages; the other also sees the comparison and review invitation. On day seven ask a fresh attribution question without showing either group the answer. Score correct detail and correct source separately using a rubric set beforehand. Record group sizes and uncertainty. Three cards are enough for a feasibility test, not a catalogue-wide efficacy claim.

Measure completed delayed attribution questions per enrolled reader and voluntary returns per reader within seven days. For diagnosis, count opening the evidence, choosing a review date, and completing a due review. Interview readers who leave before revealing the answer and those who prefer uninterrupted devotional reading. Check ordinary reading completion and perceived pressure as guardrails. No behavioral events are transmitted by this prototype. Use consented pilot observation before adding telemetry. Expand the comparison bank only if readers can explain the sources and find a later review worthwhile.
