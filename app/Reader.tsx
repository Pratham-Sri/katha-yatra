"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { guideById, guides, imagePath, illustrations, lessonById, lessons, samples } from "./data";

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

export default function Reader({ chapters = [], epic }: { chapters?: Entry[]; epic?: EpicPage }) {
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
    if (screen === "story" && lesson) remember({title:lesson.title,href:pathname,detail:lesson.book+" · Illustrated story"});
    if (epic) remember({title:epic.titles[epic.n-1],href:pathname,detail:epic.book.title});
    const guide = screen === "guide" && guideById(id);
    if (guide) remember({title:guide.title,href:pathname,detail:guide.type});
  }, [pathname, screen, lesson, epic, id]);

  const content = useMemo(() => {
    if (screen === "home") return <Landing chapters={chapters}/>;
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
    if (screen === "learn") return <Learn journal={journal} />;
    return <NotFound />;
  }, [screen, id, lesson, language, journal, chapters, epic]);

  return <>
    <a className="skip" href="#main-content">Skip to content</a><header><div className="bar"><Link className="brand" href="/"><span className="mark" aria-hidden="true">✺</span> KathaYatra</Link>
      <nav aria-label="Main navigation">{[["/","Home","home"],["/granth","Scriptures","granth epics"],["/learn","Stories","learn story verse quiz"],["/library","Explore","library explore gallery guide"],["/journey","My journey","journey"]].map(([href,label,screens])=><Link key={href} href={href} aria-current={screens.split(" ").includes(screen) ? "page" : undefined}>{label}</Link>)}</nav>
    </div></header>
    <main id="main-content" tabIndex={-1}>{content}</main><footer>KathaYatra · Private research edition</footer>
  </>;
}

function Learn({ journal }: { journal: Journal }) {
  const next = lessons.find((item) => !journal.read.includes(`story/${item.id}`)) || lessons[0];
  return <><section className="hero"><img className="cover-art" src={imagePath(next.art?.file)} alt="" /><p className="eyebrow">{next.book} · Katha</p><h1>{next.title}</h1><p>{next.hook}</p><div className="actions"><ButtonLink href={`/story/${next.id}`} primary>Enter the story →</ButtonLink></div></section><div className="actions"><ButtonLink href="/granth">Read the Granth</ButtonLink><ButtonLink href="/gallery">Explore paintings</ButtonLink><ButtonLink href="/epics">Read the epics</ButtonLink></div><h2>Illustrated stories</h2><div className="grid">{lessons.map((item) => <Card key={item.id} lesson={item} journal={journal} />)}</div></>;
}

function Story({ lesson, language, setLanguage, saved, onSave, onRead }: any) {
  const scenes = language === "hi" ? lesson.scenesHi : language === "en" ? lesson.scenes : lesson.regional?.[language] || lesson.scenes;
  return <><Link className="back" href="/learn">← Stories</Link><p className="eyebrow">{lesson.book} · Katha</p><h1>{lesson.title}</h1><p className="meta">Original retelling · {lesson.chapter}</p><div className="actions"><label>Story language<select value={language} onChange={(event) => setLanguage(event.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="mr">मराठी</option><option value="ne">नेपाली</option></select></label><button onClick={onSave}>{saved ? "Remove bookmark" : "Bookmark"}</button><button onClick={() => speech(scenes.map((scene: any) => scene[1]).join(" "))}>Listen</button></div><article className="reading">{scenes.map((scene: any, index: number) => <section key={scene[0]}><h3>{scene[0]}</h3><p>{scene[1]}</p>{lesson.art?.after === index && <figure className="scene-art"><img src={imagePath(lesson.art.file)} alt={lesson.art.alt || "Illustration"} /><figcaption>Illustration</figcaption></figure>}</section>)}<h3>Reflection</h3><p>{lesson.reflection}</p></article><div className="actions"><ButtonLink href={`/verse/${lesson.id}`}>Read the source</ButtonLink><ButtonLink href={`/quiz/${lesson.id}`} primary onClick={onRead}>Take the quiz →</ButtonLink></div></>;
}

function Quiz({ lesson, onComplete }: any) {
  const [index, setIndex] = useState(0); const [message, setMessage] = useState(""); const question = lesson.quiz[index];
  if (!question) return <><p className="eyebrow">Lesson complete</p><h1>{lesson.title}</h1><p>You answered every question correctly.</p><ButtonLink href="/journey" primary>View my journey</ButtonLink></>;
  return <><Link className="back" href={`/story/${lesson.id}`}>← Return to story</Link><p className="eyebrow">Knowledge check · {index + 1} of {lesson.quiz.length}</p><h2>{question[0]}</h2><div className="options">{question.slice(1, 4).map((answer: string, answerIndex: number) => <button key={answer} onClick={() => { if (answerIndex === question[4]) { setMessage(`Correct. ${question[5]}`); } else setMessage("Try again. Revisit the story if you need a hint."); }}>{answer}</button>)}</div><p className="notice">{message}</p>{message.startsWith("Correct") && <button onClick={() => { if (index + 1 === lesson.quiz.length) onComplete(); setIndex(index + 1); setMessage(""); }}>{index + 1 === lesson.quiz.length ? "Finish lesson" : "Next question"}</button>}</>;
}

function Gallery() { return <><p className="eyebrow">Visual library</p><h1>Paintings and scenes</h1><div className="grid">{illustrations.map((art: any) => <article className="card" key={`${art.owner}-${art.file}`}><img src={imagePath(art.file)} alt={art.alt} /><p className="meta">{lessonById(art.owner)?.title || guideById(art.owner)?.title}</p></article>)}</div></>; }
function Library() { return <><p className="eyebrow">Reference library</p><h1>Explore the library</h1><div className="actions"><ButtonLink href="/explore">Characters</ButtonLink><ButtonLink href="/gallery">Paintings</ButtonLink><ButtonLink href="/granth">Scriptures</ButtonLink></div><h2 className="section">Reading guides</h2><div className="grid">{(guides as any[]).map((guide) => <Link className="card" href={`/guide/${guide.id}`} key={guide.id}><p className="eyebrow">{guide.type}</p><h3>{guide.title}</h3><p>{guide.body}</p></Link>)}</div></>; }
function Journey({ journal }: { journal: Journal }) { return <><p className="eyebrow">My journey</p><h1>Your reading journal</h1><Resume/>{!journal.saved.length && !journal.completed.length && <p>Bookmark a story as you read to keep it here. <Link className="back" href="/learn">Browse stories →</Link></p>}<h2>Completed · {journal.completed.length} / {lessons.length}</h2><div className="grid">{lessons.filter((lesson) => journal.completed.includes(lesson.id)).map((lesson) => <Card key={lesson.id} lesson={lesson} journal={journal} />)}</div><h2 className="section">Bookmarks</h2><div className="grid">{lessons.filter((lesson) => journal.saved.includes(lesson.id)).map((lesson) => <Card key={lesson.id} lesson={lesson} journal={journal} />)}</div></>; }
function Explore({ name }: { name?: string }) { const names = [...new Set(lessons.flatMap((lesson) => lesson.characters))].sort(); if (!name) return <><p className="eyebrow">Character index</p><h1>Explore the stories</h1><div className="actions">{names.map((item) => <ButtonLink href={`/explore/${encodeURIComponent(item)}`} key={item}>{item}</ButtonLink>)}</div></>; const related = lessons.filter((lesson) => lesson.characters.includes(decodeURIComponent(name))); return <><Link className="back" href="/explore">← All characters</Link><h1>{decodeURIComponent(name)}</h1><div className="grid">{related.map((lesson) => <Card lesson={lesson} journal={emptyJournal} key={lesson.id} />)}</div></>; }
function Guide({ id }: { id?: string }) { const guide = guideById(id) as any; return guide ? <><Link className="back" href="/library">← Reference library</Link><p className="eyebrow">{guide.type}</p><h1>{guide.title}</h1><article className="reading"><p>{guide.body}</p><a className="back" href={guide.url}>Open source ↗</a></article></> : <NotFound />; }
function Verse({ lesson }: { lesson?: any }) { const sample = (samples as any[]).find((item) => item.id === lesson?.source); return lesson ? <><Link className="back" href={`/story/${lesson.id}`}>← Story</Link><p className="eyebrow">{lesson.book}</p><h1>{lesson.title}</h1><article className="reading"><p className="quote">{sample?.sanskrit || lesson.meaning}</p><p><i>{sample?.iast}</i></p><h3>Reading note</h3><p>{lesson.meaning}</p><p lang="hi">{lesson.meaningHi}</p></article></> : <NotFound />; }
function NotFound() { return <><h1>Page not found</h1><ButtonLink href="/">Return home</ButtonLink></>; }
function speech(text: string) { if (typeof window !== "undefined" && window.speechSynthesis) { window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "en-IN"; window.speechSynthesis.speak(utterance); } }
