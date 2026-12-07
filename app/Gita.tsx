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
  useEffect(()=>{
    setCopied("");
    if(n) try{localStorage.setItem("kathayatra.last-reading.v1", JSON.stringify(gitaEntries[n-1]));}catch{}
  },[n]);
  const contents=<ol className="entry-list">{gitaEntries.map((e,i)=><li key={e.href}><Link href={e.href} aria-current={n===i+1?"page":undefined}><small>Chapter {i+1}</small><strong>{e.title}</strong></Link></li>)}</ol>;
  return <><nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href="/granth">Scriptures</Link> › {n?<Link href="/gita">Bhagavad Gita</Link>:<span>Bhagavad Gita</span>}</nav>
    {n ? <><p className="eyebrow">Bhagavad Gita · Chapter {n} of 18</p><h1>{titles[n-1]}</h1><p className="meta">Edwin Arnold’s English verse translation · The Song Celestial</p>
      <details className="chapter-picker"><summary>Jump to another chapter</summary>{contents}</details>
      <article className="reading epic-text" lang="en">{text}</article><div className="actions">{n>1&&<Link className="btn" href={"/gita/"+(n-1)}>← Previous chapter</Link>}
      <Link className="btn primary" href={n<18?"/gita/"+(n+1):"/gita"}>{n<18?"Next chapter →":"Return to Gita contents"}</Link>
      <button onClick={async()=>{try{await navigator.clipboard.writeText(location.href);setCopied("Chapter link copied.");}catch{setCopied(location.href);}}}>Copy chapter link</button><span role="status">{copied}</span></div></>:
      <><h1>Bhagavad Gita</h1><figure className="gita-plate"><img src="/art/gita.webp" alt="Krishna and Arjuna in conversation on their chariot"/><figcaption>AI illustration of the dialogue at Kurukshetra</figcaption></figure><p>In the Mahabharata, Arjuna asks his charioteer Krishna for guidance. Begin with his question in chapter one, or choose a chapter below.</p>
      <Link className="btn primary" href="/gita/1">Begin the dialogue →</Link><h2 className="section">Chapters</h2>{contents}</>}
    <StudyLink page={"gita/"+n}/><details className="chapter-picker"><summary>About this translation and its notes</summary><p>Edwin Arnold’s <i>The Song Celestial</i> is an English poetic rendering. Arnold discusses omitted verses in his notes. <a className="back" href="/texts/arnold-song-celestial.txt">Read the edition with its preface and footnotes</a> · <a className="back" href="https://www.gutenberg.org/ebooks/2388">Project Gutenberg source</a></p></details>
  </>;
}
