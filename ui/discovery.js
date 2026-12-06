function storyScenes(l) {
  return state.language==="hi" ? l.scenesHi : l.regional[state.language] || l.scenes;
}
app.addEventListener("change",event=>{
  if(event.target.id!=="story-language") return;
  speech(); state.language=event.target.value; persist(); render();
  document.getElementById("story-language").focus();
});
const guideById = id => guides.find(item => item.id === id);
const sourceLink = g => `<a class="back" href="${esc(g.url)}">${esc(g.ref)} ↗</a>`;
function calendarDay(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}
function recordVisit() {
  const {screen, id, lesson} = route();
  if (!(screen === "story" && lesson || screen === "guide" && guideById(id))) return;
  const address = screen + "/" + id;
  state.history = [address, ...state.history.filter(item=>item !== address)];
  const today = calendarDay();
  if (!state.days.includes(today)) state.days.push(today);
  persist();
}
function readingStreak() {
  let day = calendarDay();
  if (!state.days.includes(day)) day--;
  let count = 0;
  while (state.days.includes(day)) { count++; day--; }
  return count;
}
function pageTitle(address) {
  const [kind,id] = address.split("/");
  return kind === "guide" ? guideById(id)?.title : lessons.find(l=>l.id === id)?.title;
}
const familyMembers = {
  Suniti: "Mother of Dhruva and wife of Uttanapada.",
  Uttanapada: "Father of Dhruva and Uttama.",
  Suruchi: "Mother of Uttama and wife of Uttanapada.",
  Uttama: "Son of Suruchi and Uttanapada, and half-brother of Dhruva."
};
function familyChart() {
  const row=(mother,child)=>`<div class="card"><p>Parents</p><div class="actions">${link(mother,"explore/"+mother)}${link("Uttanapada","explore/Uttanapada")}</div><p>↓ Child</p>${link(child,"explore/"+child)}</div>`;
  return `<section class="section"><h2>Dhruva’s family</h2><div class="grid">${row("Suniti","Dhruva")}${row("Suruchi","Uttama")}</div>${sourceLink(guideById("family"))}</section>`;
}
function familyProfile(name) {
  return back("Character index","explore")+`<h1>${esc(name)}</h1><p>${esc(familyMembers[name])}</p>${sourceLink(guideById("family"))}<div class="actions">${link("Read Dhruva’s story","story/pole-star")}</div>`;
}
function journalExtras() {
  const latest = state.history.filter(pageTitle);
  const savedGuides = guides.filter(g=>state.saved.includes("guide/"+g.id));
  return `<section class="section"><h2>Reading activity</h2><p>${readingStreak()}-day reading streak · ${state.days.filter(d=>d>calendarDay()-7 && d<=calendarDay()).length} active days this week</p>${latest.length ? "<h3>Recently opened</h3>"+latest.map(a=>link(pageTitle(a),a)).join(" ") : "<p>Open a reading to begin your history.</p>"}${savedGuides.length ? "<h3 class='section'>Saved reference pages</h3>"+savedGuides.map(g=>link(g.title,"guide/"+g.id)).join(" ") : ""}</section>
  <details class="panel section"><summary>Reading reminder and journal transfer</summary><p>Create a daily calendar reminder at your preferred local time.</p><label>Reminder time <input type="time" id="remind-time" value="19:00"></label> ${window.webkit?.messageHandlers?.readingReminder?button("Enable daily notification","reminder","on")+" "+button("Turn off notification","reminder","off"):button("Create calendar reminder","calendar")}
  <p>To move your bookmarks and progress, copy your journal code and import it on the other device. Imports merge with existing entries.</p><label>Journal code<textarea id="journal-code" rows="3"></textarea></label><div class="actions">${button("Export journal","export")}${button("Import journal","import")}</div><p id="transfer-status" role="status"></p></details>`;
}
function libraryCards(query="", category="All") {
  const entries = [{title:"Complete Shiva Purana",type:"Sanskrit volume",body:"Shiv Mahapuran seven samhitas Shivapurana शिवपुराणम् Sanskrit chapters",ref:"All seven samhitas · chapter reader",url:"texts/shiva/index.html"},...lessons.map(l=>({title:l.title, type:"Story", image:l.art.src, body:[l.book,l.hook,...l.characters,...l.scenes.flat(),...l.scenesHi.flat(),...Object.values(l.regional).flat(2)].join(" "), ref:l.book, url:"story/"+l.id})),
    ...guides.map(g=>({...g,url:"guide/"+g.id})),...volumes.map(v=>({title:v.title,type:"Sanskrit volume",body:v.title,ref:"Devanagari and IAST",url:"texts/"+v.id+".html"}))];
  const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(w=>w && !["who","what","where","why","how","was","the","does","is","in","of","a","did","to","are","?"].includes(w)).map(w=>w.replace(/[?.,!]/g,"")).filter(Boolean);
  const ranked = entries.filter(e=>category==="All" || e.type===category).map(e=>{
    const title=e.title.toLowerCase(), body=(e.body+" "+e.ref).toLowerCase();
    return {e, score:words.reduce((n,w)=>n+(title.includes(w)?3:body.includes(w)?1:0),0)};
  }).filter(x=>!words.length || x.score>0).sort((a,b)=>b.score-a.score);
  return ranked.map(({e})=>`<a class="card" href="${e.type==="Sanskrit volume"?"":"#"}${e.url}">${e.image?`<img loading="lazy" class="result-art" src="${e.image}" alt="">`:""}<span class="eyebrow">${esc(e.type)}</span><h3>${esc(e.title)}</h3><span class="meta">${esc(e.ref)}</span></a>`).join("") || "<p>No matching reading in this edition. Try a name, place or shorter question.</p>";
}
function library() {
  const types=["All","Story","Sanskrit volume",...new Set(guides.map(g=>g.type))];
  return `<p class="eyebrow">Library</p><h1>Find a story or answer</h1><div class="search-tools"><label>Search this edition<input id="library-query" type="search" placeholder="Who taught Dhruva?"></label><label>Browse by subject<select id="library-type">${types.map(t=>`<option>${esc(t)}</option>`).join("")}</select></label></div><div class="actions">${shivaLink}${link("Browse by illustration","gallery")}${link("Ask a question","ask")}</div><div class="grid" id="library-results">${libraryCards()}</div>`;
}
function guide(g) {
  if(!g) return library();
  const key="guide/"+g.id;
  return back("Library","library")+`<p class="eyebrow">${esc(g.type)}</p><h1>${esc(g.title)}</h1><article class="reading section">${g.art?`<figure class="scene-art"><img src="${g.art.src}" alt="${esc(g.art.alt)}"><figcaption>AI-generated illustration</figcaption></figure>`:""}<p>${esc(g.body)}</p>${sourceLink(g)}</article><div class="actions">${button(state.read.includes(key)?"Mark as unread":"Mark as read","read",key)}${button(state.saved.includes(key)?"Remove bookmark":"Bookmark","save-guide",key)}${g.lesson?link("Read the story","story/"+g.lesson):""}${["narada","seven"].includes(g.id)?link("Compare both accounts","compare"): ""}</div>`;
}
let compareFeedback="";
function compare() {
  const left=guideById("seven"), right=guideById("narada");
  return back("Learning paths","learn")+`<p class="eyebrow">Compare tellings</p><h1>Who guides Dhruva?</h1><p>Follow one moment in two Puranas. Then identify the source of a detail.</p><div class="grid">${[left,right].map(g=>`<article><h3>${esc(g.ref)}</h3>${g.art?`<figure class="scene-art"><img src="${g.art.src}" alt="${esc(g.art.alt)}"><figcaption>AI-generated illustration</figcaption></figure>`:""}<p>${esc(g.body)}</p>${sourceLink(g)}</article>`).join("")}</div><section class="panel section"><h2>Match the detail</h2><p>Dhruva feels a sage’s hand on his head. Which account describes this gesture?</p><div class="actions">${button("Vishnu Purana","attribute","seven")}${button("Bhagavata Purana","attribute","narada")}</div><p role="status" id="attribution">${esc(compareFeedback)}</p></section>`;
}
const trails = [
  ["Vishnu’s forms",["story/matsya","story/churning","story/earth","story/vamana"]],
  ["Krishna by river and hill",["story/kaliya","story/govardhana"]],
  ["Shiva’s household",["story/pillar","story/ganesha"]],
  ["Hanuman’s errand",["guide/ring","guide/jewel"]],
  ["The pillar and the festival",["story/pillar","guide/flower","guide/night"]],
  ["Festivals and their stories",["story/vamana","guide/onam","guide/thrikkakara","story/govardhana","guide/parikrama"]],
  ["Dhruva’s teachers",["story/pole-star","guide/seven","guide/narada"]]
];
function readingTrails() {
  return "<h2 class='section'>Guided reading paths</h2><div class='grid'>"+trails.map(([title,pages])=>
    `<article><h3>${esc(title)}</h3><p class="meta">${pages.filter(p=>state.read.includes(p)).length} of ${pages.length} read</p><ol>${pages.map(p=>`<li><a class="back" href="#${p}">${esc(pageTitle(p))}</a></li>`).join("")}</ol></article>`).join("")+"</div>";
}
function discoveryHome() {
  const daily = guides[calendarDay()%guides.length];
  const previous = state.history.find(pageTitle);
  return `<section class="section"><h2>Read across traditions</h2><div class="grid"><a class="card" href="#compare"><p class="eyebrow">Compare two accounts</p><h3>Who guides Dhruva?</h3><p>Meet his teachers in two Puranas, then match a detail to its source.</p></a><a class="card" href="#guide/${daily.id}"><p class="eyebrow">Today’s reading</p><h3>${esc(daily.title)}</h3><span class="meta">${esc(daily.ref)}</span></a></div><div class="actions">${link("Browse the library","library")}${previous?link("Resume · "+pageTitle(previous),previous):""}</div>${readingTrails()}</section>`;
}
function updateResults() {
  const input=document.getElementById("library-query");
  if(input) document.getElementById("library-results").innerHTML=libraryCards(input.value,document.getElementById("library-type").value);
}
app.addEventListener("input",event=>{ if(event.target.id==="library-query" || event.target.id==="library-type") updateResults(); });

function makeCard(l) {
  const select=document.getElementById("quote-line");
  const canvas=document.createElement("canvas");
  canvas.width=1080; canvas.height=810;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle="#322842"; ctx.fillRect(0,0,1080,810);
  ctx.strokeStyle="#c99867"; ctx.strokeRect(38,38,1004,734);
  ctx.fillStyle="#e4bf88"; ctx.font="28px Georgia";ctx.fillText("KathaYatra",80,125);
  const line=select.value;
  ctx.font="46px Georgia";ctx.fillStyle="#fff4df";
  let words="",y=236;
  for(const word of line.split(/\s+/)) {
    const candidate=words?words+" "+word:word;
    if(words && ctx.measureText(candidate).width>900) { ctx.fillText(words,80,y); y+=62; words=word; }
    else words=candidate;
  }
  ctx.fillText(words,80,y);
  ctx.fillStyle="#e4bf88";ctx.font="30px Georgia";ctx.fillText(l.title,80,660);
  ctx.font="24px Georgia";ctx.fillText("Original retelling · "+l.chapter,80,707);
  const url=canvas.toDataURL("image/png");
  document.getElementById("quote-preview").innerHTML=`<img class="quote-image" src="${url}" alt="Illustrated text card: ${esc(line)}"><a class="btn" href="${url}" download="${l.id}-quote.png">Save picture card</a>`;
}
app.addEventListener("click", event=>{
  const picture=event.target.closest("#quote-preview a[download]");
  if(picture && window.webkit?.messageHandlers?.shareReading) {
    event.preventDefault();
    window.webkit.messageHandlers.shareReading.postMessage({kind:"picture",content:picture.href.split(",")[1]});
  }
});
function sharePanel(l) {
  const paragraphs=storyScenes(l);
  const lines=paragraphs.flatMap(s=>s[1].match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g)||[]).map(s=>s.trim()).filter(Boolean);
  return `<details class="panel section"><summary>Create a picture card</summary><label>Choose a line from the retelling<select id="quote-line">${lines.map(s=>`<option>${esc(s)}</option>`).join("")}</select></label>${button("Create card","quote")}<div id="quote-preview"></div></details>`;
}
function calendarReminder() {
  const time=document.getElementById("remind-time").value;
  if(!/^\d{2}:\d{2}$/.test(time)) return;
  const now=new Date(), day=new Date(now);
  const [h,m]=time.split(":").map(Number);
  day.setHours(h,m,0,0); if(day<=now) day.setDate(day.getDate()+1);
  const pad=n=>String(n).padStart(2,"0");
  const start=day.getFullYear()+pad(day.getMonth()+1)+pad(day.getDate())+"T"+pad(h)+pad(m)+"00";
  const event=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//KathaYatra//Reading//EN","BEGIN:VEVENT","UID:daily-reading@kathayatra.local","DTSTAMP:"+now.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""),"DTSTART:"+start,"DURATION:PT5M","RRULE:FREQ=DAILY","SUMMARY:Read a KathaYatra story","BEGIN:VALARM","TRIGGER:PT0M","ACTION:DISPLAY","DESCRIPTION:Time for a story","END:VALARM","END:VEVENT","END:VCALENDAR",""].join("\r\n");
  if(window.webkit?.messageHandlers?.shareReading) {
    window.webkit.messageHandlers.shareReading.postMessage({kind:"calendar",content:event}); return;
  }
  const a=document.createElement("a"); a.href="data:text/calendar;charset=utf-8,"+encodeURIComponent(event); a.download="KathaYatra-reading.ics"; a.click();
  document.getElementById("transfer-status").textContent="Open the calendar file to add the reminder. You can change or remove it in your calendar.";
}
function importJournal() {
  const status=document.getElementById("transfer-status");
  try {
    const code=JSON.parse(document.getElementById("journal-code").value);
    if(code.format!=="KathaYatra-1" || !["saved","completed","days","history"].every(k=>Array.isArray(code[k]))) throw Error();
    const known=new Set(lessons.map(l=>l.id));
    const guideKeys=new Set(guides.map(g=>"guide/"+g.id));
    const merge=(a,b)=>[...new Set([...a,...b])];
    state.saved=merge(state.saved,code.saved.filter(x=>known.has(x)||guideKeys.has(x)));
    state.completed=merge(state.completed,code.completed.filter(x=>known.has(x)));
    state.history=merge(state.history,code.history.filter(x=>typeof x==="string" && (guideKeys.has(x)||lessons.some(l=>x==="story/"+l.id))));
    if(Array.isArray(code.read)) state.read=merge(state.read,code.read.filter(x=>guideKeys.has(x)||lessons.some(l=>x==="story/"+l.id)));
    for(const l of lessons) {
      const i=code.positions?.[l.id];
      if(Number.isInteger(i) && i>=0 && i<l.scenes.length) state.positions[l.id]=Math.max(i,state.positions[l.id]||0);
    }
    for(const key of ["ramayana","mahabharata"]){
      const entry=code.epicPlaces?.[key],book=epics.find(b=>b.id===entry?.id && b.id.startsWith(key+"-"));
      if(book && Number.isInteger(entry.index) && entry.index>=0 && entry.index<book.sections && !state.epicPlaces[key]) state.epicPlaces[key]=entry;
    }
    state.days=merge(state.days,code.days.filter(d=>Number.isInteger(d)&&d>=0&&d<=calendarDay()));
    persist();render();
    const message=document.getElementById("transfer-status");
    message.closest("details").open=true;message.textContent="Journal merged on this device.";
  } catch { status.textContent="That code could not be imported. Paste a KathaYatra journal export."; }
}

