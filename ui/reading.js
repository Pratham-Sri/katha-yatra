// Reading history and chapter navigation are local to this edition.
const booksLoaded = new Map();
let loadingBook = "";
function receiveEpic(id, sections) {
  if(loadingBook!==id)return;
  booksLoaded.clear();
  booksLoaded.set(id,sections);
  loadingBook="";
  if(route().screen==="epic") render();
}
function epicShelf() {
  return `<h2 class="section">Read the epics</h2><div class="grid">${["ramayana","mahabharata"].map(key=>{
    const books=epics.filter(b=>b.id.startsWith(key+"-"));
    const last=state.epicPlaces[key];
    const valid=books.some(b=>last?.id===b.id && Number.isInteger(last.index) && last.index>=0 && last.index<b.sections);
    return `<section class="panel"><h3>${key==="ramayana"?"Ramayana":"Mahabharata"}</h3><p>${key==="ramayana"?"Griffith’s verse edition · six books and appendix":"Ganguli’s prose edition · all eighteen parvas"}</p>${valid?link("Resume reading","epic/"+last.id+"~"+last.index):link("Start reading","epic/"+books[0].id+"~0")}<details class="section"><summary>Choose a book</summary><div class="actions">${books.map((b,i)=>link("Book "+(i+1),"epic/"+b.id+"~0")).join("")}</div></details></section>`;
  }).join("")}</div>`;
}
function epicPage(address) {
  const [id,raw="0"]=address.split("~");
  const book=epics.find(b=>b.id===id);
  if(!book) return epicShelf();
  const index=Math.max(0,Math.min(book.sections-1,Number.parseInt(raw,10)||0));
  if(!booksLoaded.has(id)){
    if(loadingBook!==id){
      loadingBook=id;
      const script=document.createElement("script");
      script.src="texts/"+id+".js";
      script.onload=()=>script.remove();
      script.onerror=()=>{loadingBook="";script.remove();if(route().id===address)app.innerHTML=back("Library","granth")+"<p>Could not open this local book. Keep the texts folder beside the app.</p>";};
      document.head.append(script);
    }
    return "<p role='status'>Opening book…</p>";
  }
  const chapters=booksLoaded.get(id), [title,text]=chapters[index];
  const key=id.split("-")[0];
  state.epicPlaces[key]={id,index};persist();
  const adjacent=(step)=>{
    const pos=index+step;
    if(pos>=0 && pos<chapters.length)return id+"~"+pos;
    const other=epics[epics.indexOf(book)+step];
    return other?.id.startsWith(key+"-") ? other.id+"~"+(step>0?0:other.sections-1) : "";
  };
  return back("Scripture library","granth")+`<p class="eyebrow">${esc(book.title)}</p><h1>${esc(title)}</h1><p class="meta">${esc(book.credit)}</p><label>Go to a section<select id="epic-section">${chapters.map(([t],i)=>`<option value="${id}~${i}" ${i===index?"selected":""}>${esc(t)}</option>`).join("")}</select></label><article class="reading classic-text">${esc(text)}</article><div class="actions">${adjacent(-1)?link("← Previous","epic/"+adjacent(-1)):""}${adjacent(1)?link("Continue →","epic/"+adjacent(1),true):""}</div><p class="meta"><a href="${esc(book.url)}">View source edition ↗</a>${key==="ramayana"?' · <a href="texts/griffith-edition.txt">Complete file, appendix and edition terms</a>':""}</p>`;
}
app.addEventListener("change",e=>{if(e.target.id==="epic-section")location.hash="epic/"+e.target.value;});
function galleryItems(){
  return [...lessons.flatMap(l=>[l.art,...(l.extraArt||[])].map(item=>({item,title:l.title,route:"story/"+l.id,caption:l.scenes[item.after][0]}))),
    ...guides.filter(g=>g.art).map(g=>({item:g.art,title:g.title,route:"guide/"+g.id,caption:g.ref}))];
}
function gallery(){
  const items=galleryItems();
  return `<p class="eyebrow">Illustration gallery</p><h1>Stories in pictures</h1><p>${items.length} AI-generated paintings. Choose a scene to see it in detail.</p><div class="grid">${items.map((e,i)=>`<a class="card imagecard" href="#painting/${i}"><img loading="lazy" src="${e.item.src}" alt="${esc(e.item.alt)}"><h3>${esc(e.caption)}</h3><span class="meta">${esc(e.title)}</span></a>`).join("")}</div>`;
}
function painting(raw){
  const items=galleryItems(),i=Number(raw),entry=items[i];
  if(!entry)return gallery();
  return back("All paintings","gallery")+`<p class="eyebrow">${esc(entry.title)}</p><h1>${esc(entry.caption)}</h1><img class="plate" src="${entry.item.src}" alt="${esc(entry.item.alt)}"><p class="meta">AI-generated illustration · ${i+1} of ${items.length}</p><div class="actions">${i?link("← Previous","painting/"+(i-1)):""}${link("Read this story",entry.route,true)}${i+1<items.length?link("Next painting →","painting/"+(i+1)):""}</div>`;
}
function readLinks(l){
  const address="story/"+l.id;
  const path=trails.find(([,pages])=>pages.includes(address) && pages.indexOf(address)<pages.length-1);
  const next=path?.[1][path[1].indexOf(address)+1];
  const minutes=Math.max(1,Math.ceil(l.scenes.map(s=>s[1]).join(" ").split(/\s+/).length/180));
  return `<span class="meta">${minutes} min read</span><div class="actions">${l.characters.map(n=>link(n,"explore/"+encodeURIComponent(n))).join("")}</div>${next?link("Next · "+pageTitle(next),next):""}`;
}
function readerFinish(l) {
  const key="story/"+l.id;
  return `<div class="actions">${button(state.read.includes(key)?"Mark as unread":"Mark story as read","read",key)}</div>${readLinks(l)}`;
}
function readingProgress(){
  const unfinished=state.history.filter(p=>p.startsWith("story/") && !state.read.includes(p) && pageTitle(p));
  return `<section class="section"><h2>Continue reading</h2>${unfinished.length?unfinished.map(p=>link(pageTitle(p),p)).join(" "):"<p>Your unfinished stories appear here.</p>"}<p>${state.read.length} readings finished.</p></section>`;
}
function rememberPosition(){
  const {screen,id}=route();
  if(screen!=="story" || !app.querySelector("article.reading"))return;
  const nodes=[...app.querySelectorAll("section[data-scene]")];
  const at=nodes.filter(node=>node.getBoundingClientRect().top<=innerHeight*.35).pop();
  if(at && state.positions[id]!==Number(at.dataset.scene)){
    state.positions[id]=Number(at.dataset.scene);persist();
  }
}
let positionTimer;
window.addEventListener("scroll",()=>{clearTimeout(positionTimer);positionTimer=setTimeout(rememberPosition,140);},{passive:true});
function resumePosition(){
  const {screen,id}=route(), pos=state.positions[id];
  if(screen==="story" && Number.isInteger(pos) && pos>0 && !state.read.includes("story/"+id)){
    requestAnimationFrame(()=>app.querySelector('[data-scene="'+pos+'"]')?.scrollIntoView());
  }
}
function askView(){
  return `<p class="eyebrow">Ask the library</p><h1>What would you like to understand?</h1><form id="ask-form" class="search-tools"><label>Question<input id="ask-question" required placeholder="Why does Kaliya leave the river?"></label><button class="primary">Find passages</button></form><div id="answer" aria-live="polite"></div>`;
}
function answerQuestion(question){
  const ignore=new Set("who what why where when how is the of a an did does do to for in on was are and from his with their can what's".split(" "));
  const words=[...new Set(question.toLowerCase().match(/[\p{L}\p{M}]+/gu)||[])].filter(t=>!ignore.has(t));
  const material=[...guides.map(g=>({title:g.title,text:g.body,ref:g.ref,url:"guide/"+g.id})),
    ...lessons.flatMap(l=>l.scenes.map(([scene,text])=>({title:scene,text,ref:l.book+" · "+l.chapter,url:"story/"+l.id})))];
  const ranked=material.map(m=>{
    const text=m.text.toLowerCase(),title=m.title.toLowerCase();
    const hits=words.filter(w=>text.includes(w)||title.includes(w));
    return {m,n:hits.length,score:hits.reduce((total,w)=>total+(title.includes(w)?3:1),0)};
  }).filter(r=>r.n>=Math.max(1,Math.ceil(words.length*.5))).sort((a,b)=>b.score-a.score).slice(0,3);
  return ranked.length?"<h2>Passages from this edition</h2>"+ranked.map(({m})=>`<article class="reading row"><h3>${esc(m.title)}</h3><p>${esc(m.text)}</p><a class="back" href="#${m.url}">${esc(m.ref)} →</a></article>`).join(""):"<p>This edition has no matching passage. Try a character’s name or a shorter question.</p>";
}
app.addEventListener("submit",e=>{if(e.target.id==="ask-form"){e.preventDefault();document.getElementById("answer").innerHTML=answerQuestion(document.getElementById("ask-question").value);}});

