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
