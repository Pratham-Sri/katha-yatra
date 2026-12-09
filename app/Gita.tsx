"use client";
import { StudyLink } from "./Study";
import Link from "next/link";
import { useEffect, useState } from "react";
import titles from "../content/gita-titles.json";

export const gitaEntries = titles.map((title,i)=>({
  title, detail:"Bhagavad Gita · Chapter "+(i+1)+" · English",
  aliases:"Bhagavad Geeta Bhagwat Gita भगवद्गीता गीता", href:"/gita/"+(i+1),
}));
export function GitaCover(){
  return <section className="gita-cover"><img src="/art/gita.webp" alt="Krishna speaking to Arjuna in their chariot at Kurukshetra" width="800" height="460"/>
    <div><small>English verse translation · 18 chapters</small><h2>Bhagavad Gita</h2><p>Arjuna asks Krishna how to act when his duties pull him in different directions.</p>
    <Link className="btn primary" href="/gita/1">Begin chapter one →</Link>{" "}<Link className="back" href="/gita">Choose a chapter</Link></div></section>;
}
export function Gita({n,text}:{n:number;text:string}){
  const [copied,setCopied]=useState("");
  const [view,setView]=useState<"read"|"animated">("read");
  useEffect(()=>{
    setCopied("");
    if(n) try{localStorage.setItem("kathayatra.last-reading.v1", JSON.stringify(gitaEntries[n-1]));}catch{}
  },[n]);
  const contents=<ol className="entry-list gita-chapter-grid">{gitaEntries.map((e,i)=><li key={e.href}><Link href={e.href} aria-current={n===i+1?"page":undefined}><small>Chapter {i+1}</small><strong>{e.title}</strong><span>Read chapter <span aria-hidden="true">→</span></span></Link></li>)}</ol>;
  return <div className={n ? "scripture-page" : ""}>{n ? <><nav className="reader-breadcrumbs" aria-label="Breadcrumb"><Link href="/granth">Scriptures</Link><span aria-hidden="true">/</span><span>Bhagavad Gita</span><span aria-hidden="true">/</span><span>{titles[n-1]}</span></nav><header className="scripture-reader-header"><div className="scripture-reader-badges"><span className="scripture-badge">English · Verse translation</span><span className="scripture-edition">The Song Celestial · Chapter {n} of 18</span></div><div className="story-view-switch" role="group" aria-label="Reader view mode"><button type="button" aria-pressed={view === "read"} className={view === "read" ? "is-selected" : ""} onClick={() => setView("read")}>▤ <span>Reading view</span></button><button type="button" aria-pressed={view === "animated"} className={view === "animated" ? "is-selected" : ""} onClick={() => setView("animated")}>▶ <span>Animated view</span></button></div><h1>{titles[n-1]}</h1><p className="meta">Edwin Arnold’s English verse translation of the Bhagavad Gita.</p></header>
      {view === "animated" ? <section className="reader-animated-stage" aria-label="Animated scripture view"><span className="reader-animated-icon" aria-hidden="true">▶</span><h2>Animated view</h2><p>This scripture reader is ready for future animated scene data. The source text remains available in Reading view.</p></section> : <article className="reading scripture-reading epic-text" lang="en">{text}</article>}
      <nav className="scripture-navigation" aria-label="Chapter navigation">{n>1?<Link className="reader-nav-button reader-nav-secondary" href={"/gita/"+(n-1)}><span aria-hidden="true">←</span><span>Previous chapter</span></Link>:<span className="reader-nav-placeholder" aria-hidden="true" />}
      <Link className="reader-contents-link" href="/gita">Contents</Link>
      <Link className="reader-nav-button reader-nav-primary" href={n<18?"/gita/"+(n+1):"/gita"}><span>{n<18?"Next chapter":"Return to Gita contents"}</span><span aria-hidden="true">→</span></Link></nav><div className="reader-copy-row"><button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setCopied("Chapter link copied.");}catch{setCopied(location.href);}}}>Copy chapter link</button><span role="status">{copied}</span></div></>:
      <><section className="gita-landing-hero"><div className="gita-landing-copy"><p className="eyebrow">A calm entry into the dialogue</p><h1>Bhagavad Gita</h1><p>In the Mahabharata, Arjuna asks his charioteer Krishna for guidance when duty and compassion pull in different directions.</p><div className="actions"><Link className="btn primary" href="/gita/1">Begin chapter one</Link></div></div><figure className="gita-landing-art"><img src="/art/gita.webp" alt="Krishna and Arjuna in conversation on their chariot"/><figcaption>AI illustration of the dialogue at Kurukshetra</figcaption></figure></section><section className="gita-chapter-section" aria-labelledby="gita-chapters-heading"><div className="section-title"><div><h2 id="gita-chapters-heading">Chapters</h2><p>Choose a chapter to read Edwin Arnold’s English verse translation.</p></div><span className="gita-count">18 chapters</span></div>{contents}</section></>}
    <StudyLink page={"gita/"+n}/><details className="chapter-picker"><summary>About this translation and its notes</summary><p>Edwin Arnold’s <i>The Song Celestial</i> is an English poetic rendering. Arnold discusses omitted verses in his notes. <a className="back" href="/texts/arnold-song-celestial.txt">Read the edition with its preface and footnotes</a> · <a className="back" href="https://www.gutenberg.org/ebooks/2388">Project Gutenberg source</a></p></details>
  </div>;
}
