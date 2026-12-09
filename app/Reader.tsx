"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { originId, collectionHref, collectionSize, storyCollection, folkOrigins, storyOrigins, storyCatalogue, type AnthologyStory, guideById, guides, imagePath, illustrations, lessonById, lessons, samples } from "./data";

import { Study, StudyLink, StudyJourney } from "./Study";
import { Gita } from "./Gita";
import { EpicReader, EpicShelf, Landing, Resume, ScriptureShelf, remember, type Entry, type EpicPage } from "./Discovery";

type Journal = { saved: string[]; completed: string[]; read: string[] };
const emptyJournal: Journal = { saved: [], completed: [], read: [] };

function ButtonLink({ children, href, primary = false, onClick }: { children: React.ReactNode; href: string; primary?: boolean; onClick?: () => void }) {
  return <Link className={`btn${primary ? " primary" : ""}`} href={href} onClick={onClick}>{children}</Link>;
}

function Card({ lesson, journal }: { lesson: any; journal: Journal }) {
  return <Link className="card imagecard" href={`/story/${lesson.id}`}>
    <img src={imagePath(lesson.art?.file)} alt="" loading="lazy" />
    <p className="eyebrow">{lesson.book}</p><h3>{lesson.title}</h3><p>{lesson.hook}</p>
    <span className="pill">{journal.read.includes(`story/${lesson.id}`) ? "Revisit story" : "Read story"} →</span>
  </Link>;
}

export default function Reader({ chapters = [], epic, gita, episode }: { chapters?: Entry[]; epic?: EpicPage; gita?: {n:number;text:string}; episode?: {story:AnthologyStory;cantos:[string,string][]} }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [journal, setJournal] = useState<Journal>(emptyJournal);
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    try { const stored = JSON.parse(localStorage.getItem("kathayatra.journey.v1") || "{}"); setJournal({ ...stored, saved: Array.isArray(stored?.saved) ? stored.saved : [], completed: Array.isArray(stored?.completed) ? stored.completed : [], read: Array.isArray(stored?.read) ? stored.read : [] }); if (["en","hi","mr","ne"].includes(stored?.language)) setLanguage(stored.language); } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) try {localStorage.setItem("kathayatra.journey.v1", JSON.stringify({ ...journal, language }));} catch {}
  }, [ready, journal, language]);

  const save = (id: string) => setJournal((current) => ({ ...current, saved: current.saved.includes(id) ? current.saved.filter((item) => item !== id) : [...current.saved, id] }));
  const markRead = (key: string) => setJournal((current) => current.read.includes(key) ? current : { ...current, read: [...current.read, key] });
  const slug = pathname.split("/").filter(Boolean);
  const screen = slug[0] || "home";
  const id = slug[1];
  const lesson = lessonById(id);

  useEffect(() => {
    if (episode) remember({title:episode.story.title,href:pathname,detail:episode.story.book+" · Story"});
    if (screen === "story" && lesson) remember({title:lesson.title,href:pathname,detail:lesson.book+" · Illustrated story"});
    if (epic) remember({title:epic.titles[epic.n-1],href:pathname,detail:epic.book.title});
    const guide = screen === "guide" && guideById(id);
    if (guide) remember({title:guide.title,href:pathname,detail:guide.type});
  }, [pathname, screen, lesson, epic, id, episode]);

  const content = useMemo(() => {
    if (screen === "home") return <Landing chapters={chapters}/>;
    if (screen==="study") return <Study key={id || "index"} id={id}/>;
    if (episode) {
      const {story,cantos}=episode;
      const readKey="story/"+story.id;
      if (story.place) return <RegionalStory story={story} body={story.body || ""} saved={journal.saved.includes(story.id)} onSave={() => save(story.id)} onRead={() => markRead(readKey)} />;
      return <><Link className="back" href={storyShelf(story.book, story.id)}>← {story.book} stories</Link>
        <p className="eyebrow">{story.place || story.book+" · Katha"}</p><h1>{story.title}</h1>
        <p className="meta">{story.edition} · {story.reference}</p>
        <div className="actions"><button onClick={()=>save(story.id)}>{journal.saved.includes(story.id)?"Remove bookmark":"Bookmark"}</button></div>
        {story.painting&&<figure className="scene-art reading"><img src={imagePath(story.painting)} alt={story.alt}/><figcaption>AI illustration</figcaption></figure>}
        {cantos.length>0 ? <><p className="reading">{story.hook}</p>{cantos.map(([title,text])=><article className="reading" key={title}><h2>{title}</h2><div className="epic-text">{text}</div></article>)}</>:<article className="reading">{story.body?.split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}</article>}
        <div className="actions"><a className="btn" href={story.href}>Read the source · {story.reference}</a><button disabled={journal.read.includes(readKey)} onClick={()=>markRead(readKey)}>{journal.read.includes(readKey)?"Marked as read":"Mark as read"}</button></div>
        <StoryNavigation book={story.book} id={story.id}/></>;
    }
    if (gita) return <Gita {...gita}/>;
    if (epic) return <EpicReader page={epic}/>;
    if (screen === "story" && lesson) return <Story lesson={lesson} language={language} setLanguage={setLanguage} saved={journal.saved.includes(lesson.id)} onSave={() => save(lesson.id)} onRead={() => markRead(`story/${lesson.id}`)} />;
    if (screen === "quiz" && lesson) return <Quiz lesson={lesson} onComplete={() => setJournal((current) => ({ ...current, completed: current.completed.includes(lesson.id) ? current.completed : [...current.completed, lesson.id], read: current.read.includes(`story/${lesson.id}`) ? current.read : [...current.read, `story/${lesson.id}`] }))} />;
    if (screen === "gallery") return <Gallery />;
    if (screen === "library") return <Library />;
    if (screen === "granth") return <ScriptureShelf chapters={chapters} />;
    if (screen === "journey") return <Journey journal={journal} />;
    if (screen === "explore") return <Explore name={id} />;
    if (screen === "guide") return <Guide id={id} />;
    if (screen === "verse") return <Verse lesson={lesson} />;
    if (screen === "epics") return <><h1>Epics</h1><EpicShelf /></>;
    if (screen === "learn" && id) {
      const book = storyOrigins.find(name => originId(name) === id);
      return book ? <Collection book={book} page={Number(slug[2] || 1)} journal={journal}/> : <NotFound/>;
    }
    if (screen === "learn") return <Learn journal={journal} />;
    return <NotFound />;
  }, [pathname, screen, id, lesson, language, journal, chapters, epic, gita, episode]);

  const scriptureReader = Boolean(gita?.n || epic);
  return <div className={scriptureReader ? "app-shell scripture-reader-shell" : "app-shell"}>
    <a className="skip" href="#main-content">Skip to content</a>
    {!scriptureReader && <header><div className="bar"><Link className="brand" href="/"><span className="mark" aria-hidden="true">✺</span> KathaYatra</Link>
      <nav aria-label="Main navigation">{[["/","Home","home"],["/granth","Scriptures","granth epics gita"],["/learn","Stories","learn story verse quiz"],["/explore","Explore","library explore gallery guide study"],["/journey","My journey","journey"]].map(([href,label,screens])=><Link key={href} href={href} aria-current={screens.split(" ").includes(screen) ? "page" : undefined}>{label}</Link>)}</nav>
    </div></header>}
    {scriptureReader && <ScriptureContextHeader gita={gita} epic={epic} />}
    <main id="main-content" tabIndex={-1}>{content}</main>
    {!scriptureReader && <footer>KathaYatra · Private research edition</footer>}
  </div>;
}

function ScriptureContextHeader({gita, epic}:{gita?:{n:number}; epic?:EpicPage}) {
  const [bookmarked, setBookmarked] = useState(false);
  const isGita = Boolean(gita);
  const current = gita?.n || epic?.n || 1;
  const title = isGita ? "Bhagavad Gita" : epic?.book.title;
  const back = "/granth";
  const options = isGita ? Array.from({length:18}, (_,i)=>({value:i+1, label:`Bhagavad Gita · Chapter ${i+1}`})) : (epic?.titles || []).map((label,i)=>({value:i+1, label:`${epic?.book.title} · ${label}`}));
  return <header className="reader-context-header">
    <div className="reader-context-inner">
      <div className="reader-context-leading">
        <Link className="reader-back" href={back}><span aria-hidden="true">←</span><span>Back to contents</span></Link>
        <span className="reader-divider" aria-hidden="true">|</span>
        <span className="reader-book-title">{title}</span>
      </div>
      <div className="reader-context-actions">
        <label className="sr-only" htmlFor="reader-chapter-select">Switch chapter</label>
        <select id="reader-chapter-select" value={current} onChange={e=>location.assign(isGita ? `/gita/${e.target.value}` : `/epics/${epic?.book.id}/${e.target.value}`)}>
          {options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <button type="button" className="reader-bookmark" aria-label="Bookmark this chapter" aria-pressed={bookmarked} onClick={()=>setBookmarked(value=>!value)}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 4.5A2.5 2.5 0 0 1 8.5 2h7A2.5 2.5 0 0 1 18 4.5V22l-6-3.75L6 22V4.5Z" fill={bookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg></button>
      </div>
    </div>
  </header>;
}

function storyShelf(book:string, id:string) {
  return collectionHref(book, 1 + Math.floor(storyCollection(book).findIndex(s => s.id === id) / collectionSize));
}

function StoryNavigation({book,id}:{book:string;id:string}) {
  const stories = storyCollection(book);
  const index = stories.findIndex(s => s.id === id);
  const previous = stories[index - 1], next = stories[index + 1];
  return <nav className="actions" aria-label="Continue reading">
    {previous && <ButtonLink href={"/story/" + previous.id}>← {previous.title}</ButtonLink>}
    <ButtonLink href={storyShelf(book,id)}>{book} collection</ButtonLink>
    {next && <ButtonLink href={"/story/" + next.id}>{next.title} →</ButtonLink>}
    <ButtonLink href="/learn">All collections</ButtonLink>
  </nav>;
}

function StorySections(){
  return <><h2>Choose a collection</h2>
    {["Scriptures and epics","Regional folktales"].map((label,index)=><section key={label} id={index ? "regional-folktales" : "scripture-stories"}>
      <h3>{label}</h3><div className="grid xl:grid-cols-4">{storyOrigins.filter(book=>folkOrigins.includes(book) === Boolean(index)).map(book=>{
        const stories=storyCollection(book);
        return <Link id={originId(book)} className="card imagecard" key={book} href={collectionHref(book)}>
          <img loading="lazy" src={imagePath(stories[0].art)} alt=""/><h3>{book}</h3>
          <p>{stories.length} stories{stories[0].place && " · "+stories[0].place}</p>
        </Link>;
      })}</div></section>)}</>;
}

function Collection({book,page,journal}:{book:string;page:number;journal:Journal}){
  const stories=storyCollection(book);
  const pages=Math.ceil(stories.length/collectionSize);
  return <><Link className="back" href={"/learn#"+originId(book)}>← All story collections</Link>
    <h1>{book}</h1><p>{stories[0].place || "Scripture and epic stories"} · {stories.length} stories</p>
    <div className="grid xl:grid-cols-4">{stories.slice((page-1)*collectionSize,page*collectionSize).map(s=>
      <Link key={s.id} className="card imagecard" href={"/story/"+s.id}>
        <img loading="lazy" src={imagePath(s.art)} alt=""/><p className="eyebrow">{s.format}</p><h3>{s.title}</h3><p>{s.hook}</p>
        <span className="pill">{journal.read.includes("story/"+s.id)?"Revisit story":"Read story"} →</span></Link>)}</div>
    <nav className="actions section" aria-label="Collection pages">
      {page>1 && <ButtonLink href={collectionHref(book,page-1)}>← Previous page</ButtonLink>}
      {pages>1 && <span>Page {page} of {pages}</span>}
      {page<pages && <ButtonLink href={collectionHref(book,page+1)}>Next page →</ButtonLink>}
      <ButtonLink href={"/learn#"+originId(book)}>All collections</ButtonLink>
    </nav></>;
}

function Learn({ journal }: { journal: Journal }) {
  const next = storyCatalogue.find(item => !journal.read.includes(`story/${item.id}`)) || storyCatalogue[0];
  return <><section className="hero"><img className="cover-art" src={imagePath(next.art)} alt="" /><p className="eyebrow">{next.book} · Katha</p><h1>{next.title}</h1><p>{next.hook}</p><div className="actions"><ButtonLink href={`/story/${next.id}`} primary>Enter the story →</ButtonLink></div></section><div className="actions"><ButtonLink href="/granth">Read the Granth</ButtonLink><ButtonLink href="/learn#regional-folktales">Browse regional folktales</ButtonLink><ButtonLink href="/gallery">Explore paintings</ButtonLink><ButtonLink href="/epics">Read the epics</ButtonLink></div><Link className="back stories-compare-link" href="/study">Compare two readings →</Link><StorySections/></>;
}

function Story({ lesson, language, setLanguage, saved, onSave, onRead }: any) {
  const scenes = language === "hi" ? lesson.scenesHi : language === "en" ? lesson.scenes : lesson.regional?.[language] || lesson.scenes;
  const [view, setView] = useState<"read" | "animated">("read");
  const storyText = scenes.map((scene: any) => scene[1]).join(" ");
  return <div className="story-page">
    <Link className="back" href={storyShelf(lesson.book,lesson.id)}>← {lesson.book} stories</Link>
    <div className="story-progress" aria-label="Story progress">
      <div className="story-progress-line"><span>Story scenes</span><div className="story-progress-track" aria-hidden="true"><span style={{ width: scenes.length ? "100%" : "0%" }} /></div><span className="meta">{scenes.length} {scenes.length === 1 ? "scene" : "scenes"}</span></div>
      <div className="story-toolbar">
        <div className="story-language" role="group" aria-label="Story language">
          {[['en', 'English'], ['hi', 'हिन्दी'], ['mr', 'मराठी'], ['ne', 'नेपाली']].map(([code, label]) => <button key={code} type="button" lang={code === "en" ? undefined : code} aria-pressed={language === code} className={language === code ? "is-selected" : ""} onClick={() => setLanguage(code)}>{label}</button>)}
        </div>
        <div className="story-actions">
          <div className="story-view-switch" role="group" aria-label="Story view mode">
            <button type="button" aria-pressed={view === "read"} className={view === "read" ? "is-selected" : ""} onClick={() => setView("read")}>▤ <span>Reading view</span></button>
            <button type="button" aria-pressed={view === "animated"} className={view === "animated" ? "is-selected" : ""} onClick={() => setView("animated")}>▶ <span>Animated view</span></button>
          </div>
          <button type="button" className="story-bookmark" aria-pressed={saved} onClick={onSave}>{saved ? "Bookmarked" : "Bookmark story"}</button>
          <button type="button" className="story-listen" onClick={() => speech(storyText)}>Listen</button>
        </div>
      </div>
    </div>

    <header className="story-intro">
      <figure className="story-cover"><img src={imagePath(lesson.art?.file)} alt={lesson.art?.alt || "Story illustration"} /><figcaption>{lesson.book} · Illustrated story · {lesson.chapter || "Original retelling"}</figcaption></figure>
      <p className="eyebrow">{lesson.book} · Katha</p><h1>{lesson.title}</h1><p className="story-lede">{lesson.hook}</p>
    </header>

    {view === "animated" ? <AnimatedStoryView lesson={lesson} /> : <ReadingStoryView lesson={lesson} scenes={scenes} />}

    <div className="actions story-footer-actions"><ButtonLink href={`/verse/${lesson.id}`}>Read the source</ButtonLink><ButtonLink href={`/quiz/${lesson.id}`} primary onClick={onRead}>Take the quiz</ButtonLink></div>
    <StudyLink page={"story/"+lesson.id}/><StoryNavigation book={lesson.book} id={lesson.id}/>
  </div>;
}

function ReadingStoryView({ lesson, scenes }: { lesson: any; scenes: any[] }) {
  return <article className="reading story-reading">{scenes.map((scene: any, index: number) => <section key={scene[0]}><h2>{scene[0]}</h2><p>{scene[1]}</p>{lesson.art?.after === index && <figure className="scene-art"><img src={imagePath(lesson.art.file)} alt={lesson.art.alt || "Illustration"} /><figcaption>Illustration</figcaption></figure>}</section>)}{lesson.reflection && <aside className="story-reflection"><h2>Reflection</h2><p>{lesson.reflection}</p></aside>}</article>;
}

function RegionalStory({ story, body, saved, onSave, onRead }: { story: AnthologyStory; body: string; saved: boolean; onSave: () => void; onRead: () => void }) {
  const paragraphs = body.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const storyText = paragraphs.join(" ");
  return <div className="story-page regional-story">
    <Link className="back" href={storyShelf(story.book, story.id)}>← {story.book} stories</Link>
    <div className="story-progress" aria-label="Story progress">
      <div className="story-progress-line"><span>Story progress</span><div className="story-progress-track" aria-hidden="true"><span style={{ width: paragraphs.length ? "100%" : "0%" }} /></div><span className="meta">{paragraphs.length} {paragraphs.length === 1 ? "section" : "sections"}</span></div>
      <div className="story-toolbar"><span className="story-badge">Regional folktale</span><div className="story-actions"><button type="button" className="story-bookmark" aria-pressed={saved} onClick={onSave}>{saved ? "Bookmarked" : "Bookmark story"}</button><button type="button" className="story-listen" onClick={() => speech(storyText)}>Listen</button></div></div>
    </div>
    <header className="story-intro">
      {story.painting && <figure className="story-cover"><img src={imagePath(story.painting)} alt={story.alt || "Regional folktale illustration"} /><figcaption>{story.book} · Regional folktale · {story.edition}</figcaption></figure>}
      <p className="eyebrow">{story.book} · Folktale</p><h1>{story.title}</h1><p className="story-lede">{story.hook}</p>
    </header>
    <article className="reading story-reading">{paragraphs.map((paragraph, index) => <section key={`${story.id}-${index}`}><p>{paragraph}</p></section>)}</article>
    <div className="regional-source"><div><span className="eyebrow">Source reference</span><strong>{story.reference}</strong></div><a className="btn primary" href={story.href} onClick={onRead}>Read the source</a></div>
    <StoryNavigation book={story.book} id={story.id}/>
  </div>;
}

function AnimatedStoryView({ lesson }: { lesson: any }) {
  const animatedScenes = Array.isArray(lesson.animatedScenes) ? lesson.animatedScenes : [];
  return <section className="animated-story" aria-label="Animated story view">
    <div className="animated-story-head"><div><span className="story-badge">Animated story</span><p>{animatedScenes.length ? `${animatedScenes.length} animated scenes` : "Ready for animated scene data"}</p></div><div className="animated-controls"><button type="button" disabled={!animatedScenes.length}>Previous</button><button type="button" className="is-primary" disabled={!animatedScenes.length}>Auto-play</button><button type="button" disabled={!animatedScenes.length}>Next</button></div></div>
    {animatedScenes.length ? <div className="animated-canvas" data-story-id={lesson.id}>{animatedScenes.map((scene: any, index: number) => <article className="animated-scene" key={scene.id || index}><span>Scene {index + 1}</span><h2>{scene.title || "Animated scene"}</h2>{scene.image && <img src={scene.image} alt={scene.alt || ""} />}{scene.dialogue && <p>{scene.dialogue}</p>}</article>)}</div> : <div className="animated-empty"><span className="animated-empty-icon" aria-hidden="true">▶</span><h2>Animated view</h2><p>This story is ready to support character motion, dialogue, and scene controls when animated story data is available.</p></div>}
  </section>;
}

function Quiz({ lesson, onComplete }: any) {
  const [index, setIndex] = useState(0); const [message, setMessage] = useState(""); const question = lesson.quiz[index];
  if (!question) return <><p className="eyebrow">Lesson complete</p><h1>{lesson.title}</h1><p>You answered every question correctly.</p><ButtonLink href="/journey" primary>View my journey</ButtonLink></>;
  return <><Link className="back" href={`/story/${lesson.id}`}>← Return to story</Link><p className="eyebrow">Knowledge check · {index + 1} of {lesson.quiz.length}</p><h2>{question[0]}</h2><div className="options">{question.slice(1, 4).map((answer: string, answerIndex: number) => <button key={answer} onClick={() => { if (answerIndex === question[4]) { setMessage(`Correct. ${question[5]}`); } else setMessage("Try again. Revisit the story if you need a hint."); }}>{answer}</button>)}</div><p className="notice">{message}</p>{message.startsWith("Correct") && <button onClick={() => { if (index + 1 === lesson.quiz.length) onComplete(); setIndex(index + 1); setMessage(""); }}>{index + 1 === lesson.quiz.length ? "Finish lesson" : "Next question"}</button>}</>;
}

function Gallery() { return <><p className="eyebrow">Visual library</p><h1>Paintings and scenes</h1><div className="grid">{illustrations.map((art: any) => <article className="card" key={`${art.owner}-${art.file}`}><img src={imagePath(art.file)} alt={art.alt} /><p className="meta">{lessonById(art.owner)?.title || guideById(art.owner)?.title}</p></article>)}</div></>; }
function Library() { return <><p className="eyebrow">Reference library</p><h1>Explore the library</h1><div className="actions"><ButtonLink href="/study">Compare the sources</ButtonLink><ButtonLink href="/explore">Characters</ButtonLink><ButtonLink href="/gallery">Paintings</ButtonLink><ButtonLink href="/granth">Scriptures</ButtonLink></div><h2 className="section">Reading guides</h2><div className="grid">{(guides as any[]).map((guide) => <Link className="card" href={`/guide/${guide.id}`} key={guide.id}><p className="eyebrow">{guide.type}</p><h3>{guide.title}</h3><p>{guide.body}</p></Link>)}</div></>; }
function Journey({ journal }: { journal: Journal }) { return <><p className="eyebrow">My journey</p><h1>Your reading journal</h1><Resume hideJourney/><StudyJourney/>{!journal.saved.length && !journal.completed.length && <p>Bookmark a story as you read to keep it here. <Link className="back" href="/learn">Browse stories →</Link></p>}<h2>Completed quizzes · {journal.completed.length} / {lessons.length}</h2><div className="grid">{lessons.filter((lesson) => journal.completed.includes(lesson.id)).map((lesson) => <Card key={lesson.id} lesson={lesson} journal={journal} />)}</div><h2 className="section">Bookmarks</h2><div className="grid">{storyCatalogue.filter(s => journal.saved.includes(s.id)).map(s => <Link className="card imagecard" href={"/story/"+s.id} key={s.id}><img src={imagePath(s.art)} loading="lazy" alt=""/><p className="eyebrow">{s.book}</p><h3>{s.title}</h3></Link>)}</div></>; }
function Explore({ name }: { name?: string }) {
  const names = [...new Set(lessons.flatMap((lesson) => lesson.characters))].sort();
  const decodedName = name ? decodeURIComponent(name) : "";
  const related = decodedName ? lessons.filter((lesson) => lesson.characters.includes(decodedName)) : [];
  const [query, setQuery] = useState("");
  if (name) return <><Link className="back" href="/explore">← All characters</Link><p className="eyebrow">Character guide</p><h1>{decodedName}</h1><p className="meta">Stories and readings connected to this character.</p><div className="grid">{related.map((lesson) => <Card lesson={lesson} journal={emptyJournal} key={lesson.id} />)}</div></>;
  const characterCards = names.map((character) => {
    const stories = lessons.filter((lesson) => lesson.characters.includes(character));
    const first = stories[0];
    return { character, stories, first, search: `${character} ${stories.map((story) => `${story.book} ${story.title} ${story.hook}`).join(" ")}` };
  }).filter((card) => !query.trim() || card.search.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="explore-page">
    <header className="explore-intro"><div><p className="eyebrow">Characters, art, and context</p><h1>Explore</h1><p>Discover key figures, miniature paintings, and contextual reading paths. Every profile connects directly to a real story or chapter.</p></div><nav className="explore-tabs" aria-label="Explore sections"><a href="#guides-heading">Reading guides</a><a href="#gallery-heading">Artwork gallery</a></nav></header>
    <section className="explore-character-section" aria-labelledby="characters-heading"><div className="explore-section-heading"><div><h2 id="characters-heading">Character index</h2><p>Filter by name or scripture to jump to relevant stories.</p></div><label className="explore-search"><span>Filter characters</span><input type="search" value={query} placeholder="e.g. Ganesha, Parvati, Sati…" onChange={(event) => setQuery(event.target.value)} /></label></div><div className="explore-character-grid">{characterCards.map(({character,stories,first}) => <article className="explore-character-card" key={character}><div className="explore-character-main"><img src={imagePath(first?.art?.file)} alt={first ? `${character} in ${first.title}` : ""}/><div><span className="explore-badge">{first?.book || "Story guide"} · {stories.length} {stories.length === 1 ? "story" : "stories"}</span><h3>{character}</h3><p>{first?.hook || "Explore related story and scripture references."}</p></div></div><div className="explore-card-actions"><ButtonLink href={first ? `/story/${first.id}` : `/explore/${encodeURIComponent(character)}`} primary>{first ? "Read a related story" : "Open character guide"}</ButtonLink><Link className="explore-text-link" href={`/explore/${encodeURIComponent(character)}`}>View all references</Link></div></article>)}</div>{characterCards.length === 0 && <p className="explore-empty">No characters match that search.</p>}</section>
    <section className="explore-guides-section" aria-labelledby="guides-heading"><div className="explore-section-heading"><div><h2 id="guides-heading">Reading guides</h2><p>Short paths into the ideas, characters, and source traditions behind the stories.</p></div><Link className="explore-text-link" href="/library">View all guides →</Link></div><div className="explore-guide-grid">{guides.map((guide) => <Link className="explore-guide-card" href={`/guide/${guide.id}`} key={guide.id}><p className="eyebrow">{guide.type}</p><h3>{guide.title}</h3><p>{guide.body}</p><span className="explore-text-link">Open guide →</span></Link>)}</div></section>
    <section className="explore-gallery-section" aria-labelledby="gallery-heading"><div className="explore-section-heading"><div><h2 id="gallery-heading">Miniature artwork gallery</h2><p>Illustrations include descriptive text, credit context, and a path back to their source story.</p></div><Link className="explore-text-link" href="/gallery">View all paintings →</Link></div><div className="explore-gallery-grid">{illustrations.map((art: any) => { const owner = lessonById(art.owner); return <figure className="explore-art-card" key={`${art.owner}-${art.file}`}><img src={imagePath(art.file)} alt={art.alt || ""}/><figcaption><h3>{owner?.title || "Story illustration"}</h3><p>{owner ? `${owner.book} · AI-generated illustration` : "AI-generated illustration"}</p>{owner && <Link className="explore-text-link" href={`/story/${owner.id}`}>Open source story →</Link>}</figcaption></figure>; })}</div></section>
  </div>;
}
function Guide({ id }: { id?: string }) { const guide = guideById(id) as any; return guide ? <><Link className="back" href="/library">← Reference library</Link><p className="eyebrow">{guide.type}</p><h1>{guide.title}</h1><article className="reading"><p>{guide.body}</p><a className="back" href={guide.url}>Open source ↗</a></article><StudyLink page={"guide/"+id}/></> : <NotFound />; }
function Verse({ lesson }: { lesson?: any }) { const sample = (samples as any[]).find((item) => item.id === lesson?.source); return lesson ? <><Link className="back" href={`/story/${lesson.id}`}>← Story</Link><p className="eyebrow">{lesson.book}</p><h1>{lesson.title}</h1><article className="reading"><p className="quote">{sample?.sanskrit || lesson.meaning}</p><p><i>{sample?.iast}</i></p><h3>Reading note</h3><p>{lesson.meaning}</p><p lang="hi">{lesson.meaningHi}</p></article></> : <NotFound />; }
function NotFound() { return <><h1>Page not found</h1><ButtonLink href="/">Return home</ButtonLink></>; }
function speech(text: string) { if (typeof window !== "undefined" && window.speechSynthesis) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "en-IN"; window.speechSynthesis.speak(utterance); } }
