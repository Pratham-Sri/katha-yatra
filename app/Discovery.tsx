"use client";

import { StudyJourney } from "./Study";
import { GitaCover, gitaEntries } from "./Gita";
import Link from "next/link";
import { useEffect, useState } from "react";
import { collectionHref, storyCollection, storyCatalogue, storyOrigins, epics, guides, lessons, volumes, wilson } from "./data";

export type Entry = {title:string; href:string; detail:string; aliases?:string};
export type EpicPage = {book:typeof epics[number]; n:number; titles:string[]; text:string};
export const resumeKey = "kathayatra.last-reading.v1";
const shelf: Entry[] = [
  {title:"Shiva Purana",detail:"457 chapters · Sanskrit",href:"/texts/shiva/index.html",aliases:"Shiv Mahapuran Siva शिवपुराण"},
  {title:"Vishnu Purana",detail:"Wilson translation · English PDF",href:"/texts/wilson-1840.pdf#page=85",aliases:"विष्णु पुराण Visnu"},
  {title:"Ramayana",detail:"6 books · English",href:"/epics/ramayana-1/1",aliases:"Ramayan रामायण"},
  {title:"Mahabharata",detail:"18 books · English",href:"/epics/mahabharata-1/1",aliases:"Mahabharat महाभारत"},
];
const volumesList = volumes.map(v => ({title:v.title,detail:"Sanskrit source · Devanagari and IAST",href:"/texts/"+v.id+".html"}));
const englishChapters = wilson.flatMap((pages,book) => pages.map((page,i) => ({
  title:"Vishnu Purana · Book "+(book+1)+" · Chapter "+(i+1),
  detail:"Wilson translation · English PDF",href:"/texts/wilson-1840.pdf#page="+page,
})));
const epicEditions = [
  {id:"ramayana", title:"Ramayana", image:"/art/ring.jpg", alt:"Hanuman brings Rama’s ring to Sita in the ashoka grove.",
    translator:"Ralph T. H. Griffith", divisions:["Bala","Ayodhya","Aranya","Kishkindha","Sundara","Yuddha"]},
  {id:"mahabharata", title:"Mahabharata", image:"/art/lake.jpg", alt:"Yudhishthira listens to the Yaksha by a forest lake.",
    translator:"Kisari Mohan Ganguli", divisions:["Adi","Sabha","Vana","Virata","Udyoga","Bhishma","Drona","Karna","Shalya","Sauptika","Stri","Shanti","Anushasana","Ashvamedhika","Ashramavasika","Mausala","Mahaprasthanika","Svargarohana"]},
];
const books = epics.map(book => {
  const [series, number] = book.id.split("-");
  const edition = epicEditions.find(item => item.id === series);
  const division = edition?.divisions[Number(number)-1];
  const name = division ? division + (series === "ramayana" ? " Kanda" : " Parva") : "";
  return { title:book.title, name, aliases:name, detail:[name,"English",book.sections+" sections"].filter(Boolean).join(" · "),
    href:"/epics/"+book.id+"/1", series, number, sections:book.sections };
});
const stories = storyCatalogue.map(s => ({title:s.title, detail:s.book+" · "+s.format, href:"/story/"+s.id,aliases:s.place || lessons.find(l=>l.id===s.id)?.characters.join(" ") || ""}));
const references = guides.map(g => ({title:g.title,detail:g.type+" · Reference guide",href:"/guide/"+g.id}));
const normalize = (s:string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
export function remember(entry:Entry) {
  try {localStorage.setItem(resumeKey, JSON.stringify(entry));} catch {}
}
function readingLink(entry:Entry) {
  return <a href={entry.href} key={entry.title+entry.href} onClick={()=>remember(entry)}><strong>{entry.title}</strong><small>{entry.detail}</small></a>;
}
export function Resume() {
  const [last,setLast]=useState<Entry|null>(null);
  useEffect(()=>{
    function load(){
      try {const v=JSON.parse(localStorage.getItem(resumeKey)||"null"); setLast(v && typeof v.title==="string" && typeof v.detail==="string" && /^\/(texts|epics|story|guide|gita)\/[\w./#=%+&-]+$/.test(v.href) ? v : null);} catch {}
    }
    load(); window.addEventListener("pageshow",load); return ()=>window.removeEventListener("pageshow",load);
  },[]);
  return last ? <a className="resume-row" href={last.href}><span><small>Continue reading on this device</small><strong>{last.title}</strong><span>{last.detail}</span></span><b aria-hidden="true">→</b></a> : null;
}
export function Finder({chapters}:{chapters:Entry[]}) {
  const [query,setQuery]=useState("");
  const [limit,setLimit]=useState(10);
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const results=words.length ? [{title:"Bhagavad Gita",detail:"18 chapters · English verse translation",href:"/gita",aliases:"Geeta भगवद्गीता गीता"},...shelf,...gitaEntries,...volumesList,...books,...stories,...references,...chapters,...englishChapters].filter((e:Entry)=>{
    const label=normalize([e.title,e.detail,e.aliases].join(" "));
    return words.every(w=>/^\d+$/.test(w) ? label.split(/\D+/).includes(w) : label.includes(w));
  }) : [];
  return <section className="finder" aria-label="Search the reading library"><label htmlFor="find-reading">Find a scripture, chapter or story</label><div className="search-field"><span aria-hidden="true">⌕</span><input id="find-reading" type="search" value={query} placeholder="Try Shiva Purana, Sati or the Ramayana" onChange={e=>{setQuery(e.target.value);setLimit(10);}} /></div>
    {words.length>0 && <div className="search-results"><p role="status">{results.length ? results.length+" matching readings" : "No readings found. Try a scripture name or a shorter title."}</p><div className="entry-list">{results.slice(0,limit).map(readingLink)}</div>{results.length>limit && <button onClick={()=>setLimit(limit+20)}>Show more readings</button>}</div>}</section>;
}
const existingCovers: Record<string,string> = {
  bhagavatam:"/art/govardhana.jpg", matsyapurana:"/art/matsya.jpg",
  sivapurana:"/art/pillar.jpg", vamanapurana:"/art/vamana.jpg", vishnupurana:"/art/churning.jpg",
};

function PuranaShelf() {
  return <div className="book-shelf purana-shelf">{volumes.map((volume,i)=>{
    const source=volumesList[i];
    const chapterEdition=volume.id==="sivapurana" ? shelf[0] : undefined;
    const main=chapterEdition || source;
    const [title,division]=volume.title.split(" · ");
    return <div className="volume-card" key={volume.id}>
      <a href={main.href} onClick={()=>remember(main)}>
        <img loading={i<4?"eager":"lazy"} decoding="async" width="480" height="280"
          src={existingCovers[volume.id] || "/art/puranas/"+volume.id+".webp"} alt=""/>
        <div><h3>{title}</h3>{division && <p className="edition-part">{division}</p>}
          <small>{chapterEdition ? chapterEdition.detail : "Sanskrit · "+volume.rows.toLocaleString("en-US")+" source records"}</small></div>
      </a>
      {chapterEdition && <a className="edition-link" href={source.href} onClick={()=>remember(source)}>Browse the IAST source edition →</a>}
      {volume.id==="vishnupurana" && <a className="edition-link" href={shelf[1].href} onClick={()=>remember(shelf[1])}>English translation (PDF) →</a>}
    </div>;
  })}</div>;
}

export function Landing({chapters}:{chapters:Entry[]}) {
  const groups=[["scriptures","Puranas & Devi Gita"],["epic-books","Epic books"],["stories","Stories"],["guides","Reading guides"]];
  const [active,setActive]=useState("scriptures");
  useEffect(()=>{
    const follow=()=>{const hash=window.location.hash.slice(1);setActive(["epic-books","stories","guides"].includes(hash)?hash:"scriptures");};
    follow();window.addEventListener("hashchange",follow);return ()=>window.removeEventListener("hashchange",follow);
  },[]);
  return <div className="landing"><Resume/><StudyJourney compact/>
    <section className="welcome"><div><h1>Where would you like to begin?</h1><p>Meet a character through a short story, or settle into a scripture chapter by chapter.</p>
      <div className="shelf-shortcuts"><Link href="/story/ganesha">Start with Ganesha’s story →</Link><Link href="/study">Compare two readings →</Link><a href="#find-reading">Find a specific text ↓</a></div>
    </div><img src="/texts/shiva/kailash.jpg" alt="Shiva beneath a cedar on the slopes of Mount Kailash" /></section>
    <Finder chapters={chapters}/><GitaCover/>
    <h2 className="section">Browse the collection</h2><nav className="collection-nav" aria-label="Choose a collection">{groups.map(([key,label])=><a key={key} href={"#"+key} aria-current={active===key?"true":undefined} onClick={()=>setActive(key)}>{label}</a>)}</nav>
    <section id="scriptures" hidden={active!=="scriptures"}><div className="section-title"><h2>Puranas &amp; Devi Gita</h2></div>
      <p className="catalogue-note">Choose from {volumes.length} Sanskrit volumes. Some editions cover a single khanda. The AI cover paintings illustrate themes from the collection.</p><PuranaShelf/></section>
    <section id="epic-books" hidden={active!=="epic-books"}><div className="section-title"><h2>Epic books</h2></div><EpicShelf/></section>
    <section id="stories" hidden={active!=="stories"}><div className="section-title"><h2>Stories by origin</h2><Link href="/learn">All {storyCatalogue.length} stories →</Link></div>
      <div className="book-shelf">{storyOrigins.map(book=>{
        const stories=storyCollection(book);
        return <Link className="book-tile" href={collectionHref(book)} key={book}>
          <img src={"/art/"+stories[0].art} loading="lazy" alt=""/><div><h3>{book}</h3><small>{stories.length} stories</small></div></Link>;
      })}</div></section>
    <section id="guides" hidden={active!=="guides"}><div className="section-title"><h2>Reading guides</h2></div><div className="entry-list">{references.map(readingLink)}</div>
      <div className="actions section"><Link className="btn" href="/explore">Character index</Link><Link className="btn" href="/gallery">Painting gallery</Link></div>
    </section></div>;
}
export function ScriptureShelf({chapters}:{chapters:Entry[]}) {
  return <div className="scripture-library">
    <h1>Scriptures</h1>
    <p>Open a Purana in Sanskrit, choose an English translation, or read an epic by book.</p>
    <Finder chapters={chapters}/>
    <Resume/>
    <GitaCover/><section aria-labelledby="purana-heading"><div className="section-title">
      <h2 id="purana-heading">Puranas &amp; Devi Gita</h2><a href="#epic-books">Jump to epics ↓</a>
    </div><PuranaShelf/></section>
    <section id="epic-books"><div className="section-title"><h2>Epic books</h2></div><EpicShelf/></section>
  </div>;
}
export function EpicShelf(){
  return <div className="epic-shelf">{epicEditions.map(edition=>{
    const collection=books.filter(book=>book.series===edition.id);
    return <section key={edition.id} className="epic-edition" aria-label={edition.title}>
      <img className="epic-cover" src={edition.image} alt={edition.alt} loading="lazy" width="720" height="300"/>
      <div className="epic-intro"><h3>{edition.title}</h3>
        <p>{collection.length} books · English translation by {edition.translator}</p>
        <a className="btn primary" href={collection[0].href}>Start {edition.title} →</a>
      </div>
      <details className="epic-contents"><summary>Choose a book <span>({collection.length})</span></summary>
        <ol>{collection.map(book=><li key={book.href}><a href={book.href}>
          <span>Book {book.number}</span><strong>{book.name}</strong><small>{book.sections} sections</small>
        </a></li>)}</ol>
      </details>
    </section>;
  })}</div>;
}
export function EpicReader({page}:{page:EpicPage}){
  const {book,n,titles,text}=page;
  const base="/epics/"+book.id+"/";
  const index=epics.findIndex(b=>b.id===book.id);
  const nextBook=epics[index+1];
  return <><Link className="back" href="/granth">← Scriptures</Link><p className="eyebrow">{book.title}</p><h1>{titles[n-1]}</h1><label>Jump to a section<select value={n} onChange={e=>location.assign(base+e.target.value)}>{titles.map((t,i)=><option value={i+1} key={i}>{t}</option>)}</select></label><article className="reading epic-text">{text}</article><div className="actions">{n>1&&<Link className="btn" href={base+(n-1)}>← Previous section</Link>}{n<titles.length?<Link className="btn primary" href={base+(n+1)}>Next section →</Link>:nextBook?.id.split("-")[0]===book.id.split("-")[0]&&<Link className="btn primary" href={"/epics/"+nextBook.id+"/1"}>Next book →</Link>}</div><a className="back" href={book.url}>{book.credit} ↗</a></>;
}
