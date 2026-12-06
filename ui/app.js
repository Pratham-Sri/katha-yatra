"use strict";
const { lessons, samples, guides, volumes, wilson, epics } = JSON.parse(document.getElementById("content").textContent);
const app = document.getElementById("app");
const storageKey = "kathayatra.journey.v1";
let state = { saved: [], completed: [], history: [], days: [], read: [], epicPlaces: {}, positions: {}, language: "en" };
try {
  const previous = JSON.parse(localStorage.getItem(storageKey)) || {};
  for (const key of ["saved", "completed", "history", "days", "read"]) {
    if (Array.isArray(previous[key])) state[key] = previous[key];
  }
  for (const key of ["epicPlaces","positions"]) if(previous[key] && typeof previous[key]==="object") state[key]=previous[key];
  if (["hi","mr","ne"].includes(previous.language)) state.language = previous.language;
} catch {}
let storageAvailable = true;
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); }
  catch { storageAvailable = false; }
}
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const button = (label, action, value = "") => `<button data-action="${action}" data-value="${esc(value)}">${esc(label)}</button>`;
const link = (label, route, primary = false) => `<a class="btn ${primary ? "primary" : ""}" href="#${route}">${esc(label)}</a>`;
const back = (label, route) => `<a class="back" href="#${route}">← ${esc(label)}</a>`;
const sampleFor = lesson => samples.find(item => item.id === lesson.source);
const art = lesson => `<img class="cover-art" src="${lesson.art.src}" alt="" aria-hidden="true">`;
const card = lesson => `<a class="card imagecard" href="#story/${lesson.id}"><img loading="lazy" src="${lesson.art.src}" alt=""><p class="eyebrow">${esc(lesson.book)}</p><h3>${esc(lesson.title)}</h3><p>${esc(lesson.hook)}</p><span class="pill">${state.read.includes("story/"+lesson.id)?"Revisit story":"Read story"} →</span></a>`;
/*DISCOVERY*/
const shivaLink = '<a class="btn primary" href="texts/shiva/index.html">Read the Shiva Purana →</a>';
function learn() {
  const pending=state.history.find(key=>key.startsWith("story/") && !state.read.includes(key));
  const next=lessons.find(l=>pending==="story/"+l.id) || lessons.find(l=>!state.read.includes("story/"+l.id)) || lessons[0];
  return `<p class="eyebrow">The learning library</p><section class="hero">${art(next)}<p class="eyebrow">${esc(next.book)} · Katha</p><h1>${esc(next.title)}</h1><p>${esc(next.hook)}</p><div class="actions">${link("Enter the story →", "story/" + next.id)}</div></section><div class="actions">${shivaLink}${link("Explore paintings","gallery")}${link("Ask the library","ask")}${link("Read the epics","epics")}</div><h2>Illustrated stories</h2><div class="grid">${lessons.map(card).join("")}</div>${discoveryHome()}`;
}
function story(l) {
  const hindi = state.language === "hi";
  const lang = state.language;
  const paragraphs = storyScenes(l);
  const languageOptions=Object.entries({en:"English",hi:"हिन्दी",mr:"मराठी",ne:"नेपाली"}).filter(([code])=>code==="en" || code==="hi" || l.regional[code]).map(([code,name])=>`<option value="${code}" ${lang===code?"selected":""}>${name}</option>`).join("");
  const scenes = paragraphs.map(([title, text], index) => {
    const picture = [l.art,...(l.extraArt||[])].filter(art=>art.after===index).map(art=>
      `<figure class="scene-art"><img src="${art.src}" alt="${esc(hindi && art.altHi ? art.altHi : art.alt)}"><figcaption>${hindi?"एआई से निर्मित चित्र":"AI-generated illustration"}</figcaption></figure>`).join("");
    return `<section lang="${lang}" data-scene="${index}"><h3>${esc(title)}</h3><p>${esc(text)}</p>${picture}</section>`;
  }).join("");
  return back("Learning paths","learn") + `<p class="eyebrow">${esc(l.book)} · Katha</p><h1>${esc(l.title)}</h1><p class="meta">Original retelling · ${esc(l.chapter)}</p><div class="actions"><label>Story language<select id="story-language">${languageOptions}</select></label>${button(state.saved.includes(l.id) ? "Remove bookmark" : "Bookmark", "bookmark")}${button("Listen", "listen")}${button("Stop audio", "stop")}</div><p role="status" id="audio"></p><article class="reading">${scenes}<h3>Reflection</h3><p>${esc(l.reflection)}</p></article><div class="actions">${link("Read the source", "verse/" + l.id)}${link("Take the quiz →","quiz/" + l.id,true)}</div>${readerFinish(l)}${sharePanel(l)}`;
}
function granth() {
  return `<p class="eyebrow">Granth</p><h1>Scripture library</h1><section class="panel"><h2>Shiva Purana</h2><p>Read all seven samhitas in Sanskrit, chapter by chapter.</p>${shivaLink}</section>${epicShelf()}<h2 class="section">English translation</h2><section class="panel"><h3>Vishnu Purana</h3><p>H. H. Wilson’s 1840 translation, with all six books and the translator’s notes.</p>${wilson.map((pages,i)=>`<details><summary>Book ${i+1} · ${pages.length} chapters</summary><div class="actions">${pages.map((p,j)=>`<a class="btn" href="#english/${p}">Chapter ${j+1}</a>`).join("")}</div></details>`).join("")}<p class="meta"><a href="https://press.anu.edu.au/publications/textbooks/visnu-purana">Modern translation and audiobook at ANU Press ↗</a></p></section><h2 class="section">Sanskrit source collection</h2><p>${volumes.length} source files · ${volumes.reduce((n,v)=>n+v.rows,0).toLocaleString()} records in Devanagari and IAST. The files cover different portions of their respective texts.</p><div class="grid">${volumes.map(v=>`<a class="card" href="texts/${v.id}.html"><h3>${esc(v.title)}</h3><span class="meta">${v.rows.toLocaleString()} source records →</span></a>`).join("")}</div><h2 class="section">Companions to the stories</h2><div class="grid">${lessons.map(l => `<a class="card" href="#verse/${l.id}"><p class="eyebrow">${esc(l.book)}</p><h3>${esc(l.title)}</h3><span class="meta">${esc(l.reference || sampleFor(l).reference)} →</span></a>`).join("")}</div>`;
}
function english(page) {
  const p=Number(page);
  if(!wilson.flat().includes(p))return granth();
  const book=wilson.findIndex(pages=>pages.includes(p));
  const chapter=wilson[book].indexOf(p)+1;
  return back("Scripture library","granth")+`<h1>Book ${book+1}, chapter ${chapter}</h1><p>H. H. Wilson · Vishnu Purana · 1840 · page ${p} in the digital edition.</p><a class="btn" href="texts/wilson-1840.pdf#page=${p}">Open full PDF</a><object class="edition-pdf" data="texts/wilson-1840.pdf#page=${p}" type="application/pdf">Use the full PDF link above.</object><a href="https://www.lakshminarayanlenasia.com/downloads/VishnuPurana.pdf">Edition source ↗</a>`;
}
function chapterLinks(l) {
  const refs=l.citations || (l.chapterUrl ? [[l.chapter,l.chapterUrl]] : []);
  return refs.map(([label,url])=>`<p><a class="back" href="${esc(url)}">${esc(label)} ↗</a></p>`).join("");
}
function verse(l) {
  const s = sampleFor(l);
  if(!s) return back("Scripture library","granth")+`<h1>${esc(l.title)}</h1><article class="reading section"><h3>Chapter reading note</h3><p>${esc(l.meaning)}</p><p lang="hi">${esc(l.meaningHi)}</p>${chapterLinks(l)}</article>${link("Read the story","story/"+l.id)}`;
  return back("Scripture reader", "granth") + `<p class="eyebrow">${esc(l.book)}</p><h1>${esc(l.reference || s.reference)}</h1><article class="reading section"><p lang="sa" class="quote">${esc(s.sanskrit)}</p><p lang="sa-Latn"><i>${esc(s.iast)}</i></p><h3>Reading note</h3><p>${esc(l.meaning)}</p><p lang="hi">${esc(l.meaningHi)}</p>${chapterLinks(l)}<details><summary>Edition and provenance</summary><p>GRETIL via dataspoof · revision b923557 · CSV record ${s.record} (header counted). Original study notes await editorial review.</p><a class="back" href="${esc(s.url)}">Open dataset file ↗</a></details></article><div class="actions">${link("Read the story","story/"+l.id)}</div>`;
}
let quizIndex = 0, chosen = null;
function quiz(l) {
  const q = l.quiz[quizIndex];
  if (!q) return `<p class="eyebrow">Lesson complete</p><h1>${esc(l.title)}</h1><p>You answered all ${l.quiz.length} questions correctly.</p>${link("View my journey","journey",true)}`;
  return back("Return to story","story/"+l.id) + `<p class="eyebrow">Knowledge check · ${quizIndex+1} of ${l.quiz.length}</p><h2>${esc(q[0])}</h2><div class="options">${q.slice(1,4).map((answer,i)=>button(answer,"answer",i)).join("")}</div><div aria-live="polite" class="section">${chosen === null ? "" : chosen === q[4] ? `<p class="notice">Correct. ${esc(q[5])}</p>${button(quizIndex+1 === l.quiz.length ? "Finish lesson" : "Next question","next")}` : "<p>Try again. Revisit the story if you need a hint.</p>"}</div>`;
}
const names = [...new Set(lessons.flatMap(l=>l.characters))].sort();
function explore(name) {
  if (Object.hasOwn(familyMembers,name)) return familyProfile(name);
  if (!names.includes(name)) return `<p class="eyebrow">Character index</p><h1>Explore the stories</h1><div class="actions">${names.map(n=>link(n,"explore/"+encodeURIComponent(n))).join("")}</div>${familyChart()}`;
  return back("All characters","explore")+`<h1>${esc(name)}</h1><div class="grid section">${lessons.filter(l=>l.characters.includes(name)).map(l=>`<div class="card"><p class="eyebrow">${esc(l.book)}</p><h3>${esc(l.title)}</h3><p>${esc(l.connections[l.characters.indexOf(name)])}</p><p class="meta">${esc(l.chapter)}</p>${link("Visit story","story/"+l.id)}</div>`).join("")}</div>`;
}
function journey() {
  const saved = lessons.filter(l=>state.saved.includes(l.id));
  const done = lessons.filter(l=>state.completed.includes(l.id));
  return `<p class="eyebrow">My journey</p><h1>Your reading journal</h1><h2 class="section">Completed · ${done.length} / ${lessons.length}</h2><div class="grid">${done.length ? done.map(card).join("") : "<p>Finish a story quiz to record your first lesson.</p>"}</div><h2 class="section">Bookmarks</h2><div class="grid">${saved.length ? saved.map(card).join("") : "<p>Bookmark a story to return to it here.</p>"}</div>${readingProgress()}${journalExtras()}`;
}
function route() {
  const [screen = "learn", raw = ""] = location.hash.slice(1).split("/");
  let id; try { id = decodeURIComponent(raw); } catch { id = ""; }
  return { screen: screen || "learn", id, lesson: lessons.find(l=>l.id === id) };
}
function render() {
  const { screen,id,lesson } = route();
  const views = { gallery, painting:()=>painting(id),epics:epicShelf,epic:()=>epicPage(id),ask:askView,learn, granth, journey, library, compare, english:()=>english(id), guide:()=>guide(guideById(id)), explore:()=>explore(id), story:()=>story(lesson), verse:()=>verse(lesson), quiz:()=>quiz(lesson) };
  const valid = Object.hasOwn(views,screen) && (!["story","verse","quiz"].includes(screen) || lesson);
  app.innerHTML = (valid ? views[screen]() : learn()) + (storageAvailable ? "" : "<p role='status'>Device storage is unavailable. Progress lasts for this session.</p>");
  const active = ({story:"learn",quiz:"learn",verse:"granth",english:"granth",guide:"library",compare:"learn"})[screen] || screen;
  document.querySelectorAll("nav a").forEach(a=>{ if(a.hash==="#"+active) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); });
}
function speech(text="", lang="en-IN") {
  if(window.webkit?.messageHandlers?.narrate) { window.webkit.messageHandlers.narrate.postMessage({text,lang}); return true; }
  if(!window.speechSynthesis) return false;
  window.speechSynthesis.cancel();
  if(text) { const utterance=new SpeechSynthesisUtterance(text); utterance.lang=lang; window.speechSynthesis.speak(utterance); }
  return true;
}
app.addEventListener("click", event=>{
  const b = event.target.closest("button[data-action]");
  if (!b) return;
  const {lesson:l} = route();
  switch(b.dataset.action) {
    case "read": {
      const key=b.dataset.value;state.read=state.read.includes(key)?state.read.filter(x=>x!==key):[...state.read,key];break;
    }
    case "attribute":
      compareFeedback=b.dataset.value==="narada"?"Correct. Bhagavata Purana 4.8.25 describes Narada touching Dhruva’s head.":"Look again at Bhagavata Purana 4.8.25. Who approaches the child?";
      document.getElementById("attribution").textContent=compareFeedback; return;
    case "save-guide": {
      const key=b.dataset.value;
      state.saved=state.saved.includes(key)?state.saved.filter(x=>x!==key):[...state.saved,key]; break;
    }
    case "quote": makeCard(l); return;
    case "reminder": window.webkit.messageHandlers.readingReminder.postMessage({action:b.dataset.value,time:document.getElementById("remind-time").value});return;
    case "calendar": calendarReminder(); return;
    case "import": importJournal(); return;
    case "export": {
      const field=document.getElementById("journal-code");
      field.value=JSON.stringify({format:"KathaYatra-1",saved:state.saved,completed:state.completed,history:state.history,days:state.days,read:state.read,epicPlaces:state.epicPlaces,positions:state.positions});
      field.focus();field.select();return;
    }
    case "bookmark": state.saved = state.saved.includes(l.id) ? state.saved.filter(id=>id!==l.id) : [...state.saved,l.id]; break;
    case "listen": {
      const ok=speech(storyScenes(l).map(scene=>scene.join(". ")).join(" "),({en:"en-IN",hi:"hi-IN",mr:"mr-IN",ne:"ne-NP"})[state.language]);
      document.getElementById("audio").textContent=ok?"Device narration requested.":"Narration is unavailable on this device."; return;
    }
    case "stop": speech(); document.getElementById("audio").textContent="Audio stopped."; return;
    case "answer": chosen=Number(b.dataset.value); break;
    case "next":
      if(chosen!==l.quiz[quizIndex]?.[4]) return;
      quizIndex++; chosen=null;
      if(quizIndex===l.quiz.length && !state.completed.includes(l.id)) state.completed.push(l.id);
      if(quizIndex===l.quiz.length && !state.read.includes("story/"+l.id)) state.read.push("story/"+l.id);
      break;
  }
  persist(); render();
});
window.addEventListener("hashchange",()=>{ speech(); quizIndex=0; chosen=null; compareFeedback=""; recordVisit(); render(); app.focus(); window.scrollTo(0,0); resumePosition(); });
recordVisit();
render();resumePosition();


