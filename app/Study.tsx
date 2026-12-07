"use client";

import Link from "next/link";
import {useEffect, useState} from "react";
import {guides} from "./data";

const guide = (id:string) => {
  const item=guides.find(g=>g.id===id)!;
  return {label:item.ref, passage:item.body, href:"/guide/"+id, url:item.url};
};
const cards=[
  {id:"dhruva",title:"Who guides Dhruva?",question:"In the Vishnu Purana and the Bhagavata Purana, who teaches Dhruva how to worship?",answer:"The Vishnu Purana gives the teaching role to seven sages. The Bhagavata Purana gives it to Narada. The devotional journey is shared; the teacher changes with the telling.", sources:[guide("seven"),guide("narada")], pages:["story/pole-star","guide/seven","guide/narada"]},
  {id:"arjuna",title:"What changes between Arjuna’s question and Krishna’s reply?",question:"What does Arjuna do at the end of chapter 1, and how does Krishna describe the motive for action in chapter 2?",answer:"Arjuna drops his bow as he considers the cost to his kin. In chapter 2 Krishna asks him to act with attention to the deed and without making its reward his motive.",sources:[
    {label:"Bhagavad Gita 1 · Edwin Arnold",passage:"Arjuna sank upon his chariot-seat,\nAnd let fall bow and arrows, sick at heart.",href:"/gita/1",url:"/texts/arnold-song-celestial.txt"},
    {label:"Bhagavad Gita 2 · Edwin Arnold",passage:"Thy motive, not the fruit which comes from them.\nAnd live in action! Labour!",href:"/gita/2",url:"/texts/arnold-song-celestial.txt"}
  ],pages:["gita/1","gita/2"]},
  {id:"epic-choices",title:"What earns trust in the two epics?",question:"What helps Sita trust Hanuman, and what reason does Yudhishthira give the Yaksha for choosing Nakula?",answer:"Sita recognizes Rama’s ring. At the lake, Yudhishthira explains that choosing Nakula would leave both Kunti and Madri with a living son. One scene turns on recognizing an object; the other on hearing the reason for a choice.",sources:[guide("ring"),guide("lake")],pages:["guide/ring","guide/lake"]},
];
const storageKey="kathayatra.study.v1";
type Place={due:number;level:number};
type Queue=Record<string,Place>;
function load():Queue{
  const raw=JSON.parse(localStorage.getItem(storageKey)||"{}");
  return Object.fromEntries(cards.flatMap(({id})=>{
    const v=raw?.[id];
    return Number.isFinite(v?.due)&&Number.isInteger(v.level)&&v.level>=0&&v.level<=3?[[id,v]]:[];
  }));
}
function nextDate(days:number){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+days);return d.getTime();}
function dateLabel(t:number){return new Date(t).toLocaleDateString(undefined,{month:"short",day:"numeric"});}
export function StudyLink({page}:{page:string}){
  const card=cards.find(item=>item.pages.includes(page));
  return card?<aside className="study-invite"><small>Compare two readings</small><Link href={"/study/"+card.id}>{card.title} →</Link></aside>:null;
}
export function StudyJourney({compact=false}:{compact?:boolean}){
  const [queue,setQueue]=useState<Queue>({});
  const [now,setNow]=useState(0);
  useEffect(()=>{
    function sync(){try{setQueue(load());}catch{}setNow(Date.now());}
    sync();window.addEventListener("pageshow",sync);window.addEventListener("focus",sync);window.addEventListener("storage",sync);
    return ()=>{window.removeEventListener("pageshow",sync);window.removeEventListener("focus",sync);window.removeEventListener("storage",sync);};
  },[]);
  const due=cards.filter(c=>queue[c.id]?.due<=now);
  if(compact&&!due.length)return null;
  const pending=cards.filter(c=>queue[c.id]&&queue[c.id].due>now).sort((a,b)=>queue[a.id].due-queue[b.id].due);
  return <section className="study-invite"><h2>{due.length?"Ready to revisit":"My reading practice"}</h2>{due.map(c=><Link key={c.id} href={"/study/"+c.id}>{c.title} →</Link>)}
    {!compact&&<>{pending.map(c=><p key={c.id}><Link href={"/study/"+c.id}>{c.title}</Link> · {dateLabel(queue[c.id].due)}</p>)}<Link href="/study">Browse source comparisons →</Link></>}
  </section>;
}
export function Study({id}:{id?:string}){
  const card=cards.find(c=>c.id===id);
  const [shown,setShown]=useState(false);
  const [saved,setSaved]=useState<Place|null>(null);
  const [ready,setReady]=useState(false);
  const [notice,setNotice]=useState("");
  useEffect(()=>{try{setSaved(card?load()[card.id]||null:null);}catch{}setReady(true);},[card]);
  if(!card)return <><p className="eyebrow">Guided reading</p><h1>Compare the sources</h1><p>Take one question into two readings. Try answering from memory, then check the passages side by side.</p><div className="grid">{cards.map(c=><Link key={c.id} className="card" href={"/study/"+c.id}><h2>{c.title}</h2><small>{c.sources.map(s=>s.label).join(" · ")}</small></Link>)}</div></>;
  function update(result:"again"|"recalled"|"remove"){
    if(!card)return;
    try{
      const queue=load();
      if(result==="remove"){delete queue[card.id];localStorage.setItem(storageKey,JSON.stringify(queue));setSaved(null);setNotice("Removed from your review list.");return;}
      const prior=queue[card.id];
      const level=result==="again"?0:prior&&prior.due>Date.now()?prior.level:Math.min((prior?.level??0)+1,3);
      const place=result==="recalled" && prior && prior.due>Date.now() ? prior : {level,due:nextDate([1,3,7,14][level])};
      queue[card.id]=place;localStorage.setItem(storageKey,JSON.stringify(queue));setSaved(place);setNotice("Saved to My journey for "+dateLabel(place.due)+".");
    }catch{setNotice("Device storage is unavailable. You can still read and compare the passages.");}
  }
  return <><Link className="back" href="/study">← All comparisons</Link><p className="eyebrow">Source comparison</p><h1>{card.title}</h1>
    <section className="panel"><h2>Try it from memory</h2><p>{card.question}</p><button className="primary" aria-expanded={shown} onClick={()=>setShown(!shown)}>{shown?"Hide answer and passages":"Check the answer and passages"}</button></section>
    {shown&&<><h2 className="section">Compare your answer</h2><p>{card.answer}</p><div className="evidence-grid">{card.sources.map(s=><article key={s.href}><h3>{s.label}</h3><small>{s.href.startsWith("/gita")?"Translation excerpt":"Editorial reading note"}</small><p>{s.passage}</p><Link className="back" href={s.href}>Read in context →</Link> · <a className="back" href={s.url}>Source edition</a></article>)}</div><section className="study-invite"><h2>Revisit this question?</h2><p>Choose when it returns in My journey on this device.</p><div className="actions"><button disabled={!ready} onClick={()=>update("again")}>Practice tomorrow</button><button disabled={!ready} onClick={()=>update("recalled")}>I recalled it · space out reviews</button></div></section></>}
    {saved&&<div className="actions"><Link href="/journey">My journey · review {dateLabel(saved.due)}</Link><button onClick={()=>update("remove")}>Remove from review</button></div>}<p role="status">{notice}</p></>;
}

