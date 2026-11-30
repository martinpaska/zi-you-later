/* ---------- Reading (Čtení), Chinese 1 only: two short ORIGINAL texts for each of Lessons 1–10, written for this app on the
   themes of the lesson with only the words and grammar taught by then (reading/texts.txt, checked and built into reading.json by
   reading/build.py). Three screens: the list of texts, the reader (tone colours, pinyin, translation, tap a word, audio) and the
   questions, which stamp a red 读 seal on the text. reading.json is fetched the first time the screen opens, like phonetics.json.
   Done texts are kept in stats.read ({id: time}), so they sync with the account like the rest of the progress. ---------- */
let RD=null,rdLoad=null,RD_PLAY=null;
function loadRd(){
  if(RD)return Promise.resolve(RD);
  if(!rdLoad)rdLoad=fetch('reading.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{
    const byId=new Map();for(const l in j.texts)for(const t of j.texts[l])byId.set(t.id,t);return RD={texts:j.texts,byId}}).catch(e=>{rdLoad=null;throw e});
  return rdLoad;
}
const rdDone=id=>!!(stats.read&&stats.read[id]);
function rdStamp(id){stats.read={...(stats.read||{}),[id]:stats.read&&stats.read[id]||Date.now()};stats.u=Date.now();saveSrs()}
/* a word of reading.json: [zh, pinyin, lesson of the word (0: a name, number …), key (when it is not w:zh|pinyin), gloss] */
const rdKey=w=>w[3]||(w[2]?'w:'+w[0]+'|'+w[1]:'');
// one key can be two entries of the word list (号 hào: Lesson 3 "date", Lesson 9 "size"): the one of the word's lesson, for its meaning
const rdItem=w=>{const k=rdKey(w);return WD.find(x=>x.k===k&&+x.l===w[2])||BYKEY.get(k)||null};
const rdZh=s=>state.script==='t'?toTrad(s):s;
const RD_KIND={dialogue:'Dialogue',diary:'Diary',letter:'Letter',email:'Email'};
const rdSeal=(id,cls='sm')=>`<span class="stamp ${cls} rdseal${rdDone(id)?' done':''}" aria-hidden="true" lang="zh-Hans"><span>读</span></span>`;
/* the first line of a text, in plain characters, for its card */
const rdFirst=t=>rdZh(t.lines.find(l=>l.w.some(w=>/[㐀-鿿]/.test(w[0]))).w.map(w=>w[0]).join(''));

/* ---------- 1. the texts of every lesson ---------- */
async function reading(){
  if(HSK){open(bar(0,'','‹ Home')+`<h2>Reading</h2><p class="muted">The reading texts follow the Chinese 1 course (Integrated Chinese 1/1). Switch to it with the course button at the top of Home.</p>`);return}
  if(!RD){open(bar(0,'','‹ Home')+`<h2>Reading</h2><p class="hint" id="rdload">Loading…</p>`);
    try{await loadRd()}catch(e){if($('rdload'))$('rdload').textContent='Could not load the texts. Check your connection and try again.';return}
    if(!$('rdload'))return}
  const art=modeArt('reading');
  open(bar(0,'','‹ Home')+`<div class="shead">${art?`<span class="sart">${art}</span>`:''}<div><h2>Reading</h2><p class="muted">Two short texts for every lesson, written for this app with only the words and grammar you know by then. Read, listen, tap a word you don't know, then answer a few questions.</p></div></div>
    <div class="rdlist">${LESSONS.filter(l=>RD.texts[l]).map(l=>{const ts=RD.texts[l],n=ts.filter(t=>rdDone(t.id)).length;
      return `<section class="rdl"><div class="rdlh"><h3><span>${LNAME(l)}</span> <span class="han">${LZH[l]}</span></h3><span class="rdn${n===ts.length?' all':''}">${n} / ${ts.length} read</span></div>
        <div class="rdcards">${ts.map(t=>`<button class="rdcard${rdDone(t.id)?' done':''}" data-rt="${t.id}" type="button">
          <span class="rdfirst han">${esc(rdFirst(t))}</span><span class="rdtopic">${esc(t.title)}</span><span class="rdmeta"><span>${RD_KIND[t.kind]}</span> · <span>about ${t.min} min</span></span>${rdSeal(t.id)}</button>`).join('')}</div></section>`}).join('')}</div>`);
  M().querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>rdRead(b.dataset.rt));
}

/* one word as ruby: a pinyin syllable over each character, coloured by tone; erhua (哪儿 nǎr) gets the pinyin over the whole word */
function rdWordHtml(w){
  const zh=rdZh(w[0]),ch=[...zh],sy=(w[1].match(SYL)||[]),cell=(p,c,t)=>`<span class="rb"><small class="pyl">${p}</small><span class="han${t!=null?' t'+t:''}">${esc(c)}</span></span>`;
  if(ch.length===sy.length)return ch.map((c,i)=>cell(pyHtml(sy[i]),c,sylTone(sy[i]))).join('');
  if(ch.length===sy.length+1&&/[儿兒]$/.test(zh)){const t=sy.map(sylTone);return `<span class="rb rbw"><small class="pyl">${pyHtml(w[1])}</small><span class="han">${ch.map((c,i)=>`<span class="t${i<t.length?t[i]:0}">${esc(c)}</span>`).join('')}</span></span>`}
  return `<span class="rb rbw"><small class="pyl">${pyHtml(w[1])}</small><span class="han">${esc(zh)}</span></span>`;
}
/* a line: words are buttons (tap: meaning, sound, star), punctuation sticks to the word before it */
function rdLineHtml(ws,lesson,li,gap){
  const g=[];ws.forEach((w,wi)=>{
    const pun=!/[㐀-鿿]/.test(w[0]),inGap=gap&&gap.some(([a,b])=>wi>=a&&wi<b);
    if(inGap){if(gap.some(([a])=>a===wi))g.push(`<span class="rw"><span class="rb"><small class="pyl">&nbsp;</small><span class="han rdgapb" aria-label="gap">＿</span></span>`);return}
    const h=pun?`<span class="rb rbp"><small class="pyl">&nbsp;</small><span class="han">${esc(w[0])}</span></span>`
      :`<button type="button" class="rdw${w[2]===+lesson?' rdnew':''}" data-w="${li},${wi}">${rdWordHtml(w)}</button>`;
    if(pun&&g.length)g[g.length-1]+=h;else g.push(`<span class="rw">`+h)});
  return g.map(x=>x+'</span>').join('');
}
const rdAvatars=t=>{const seen=new Map(),used=new Set();for(const l of t.lines){if(!l.sp||seen.has(l.sp[0]))continue;const n=[...l.sp[0]];const c=n.find(x=>!used.has(x))||n[0];used.add(c);seen.set(l.sp[0],[c,seen.size%4])}return seen};

/* ---------- 2. the reader ---------- */
function rdRead(id){
  const t=RD.byId.get(id);if(!t)return reading();
  const av=rdAvatars(t),prose=t.kind!=='dialogue';
  const rates=[[.6,'0.6×'],[.8,'0.8×'],[1,'1×']],rate=state.rate||.8;
  open(bar(0,'','‹ Reading')+`<div class="rdhead"><h2>${esc(t.title)}</h2><p class="muted"><span>${LNAME(t.l)}</span> · <span>${RD_KIND[t.kind]}</span> · <span>about ${t.min} min</span></p></div>
    <div class="rdtools" role="toolbar" aria-label="Reading tools">
      <button class="upy" id="rdpy" type="button" aria-pressed="${state.rdPy!==false}" aria-label="Show pinyin" title="Show pinyin">pīn</button>
      <button class="upy" id="rden" type="button" aria-pressed="${!!state.rdEn}">Translation</button>
      <div class="seg" role="group" aria-label="Script"><button data-rsc="s" aria-pressed="${state.script!=='t'}">简</button><button data-rsc="t" aria-pressed="${state.script==='t'}">繁</button></div>
      <button class="upy rdplayall" id="rdall" type="button">${PLAY}<span>Whole text</span></button>
      <div class="seg" role="group" aria-label="Speed">${rates.map(([v,n])=>`<button data-rr="${v}" aria-pressed="${Math.abs(rate-v)<.05}">${n}</button>`).join('')}</div>
    </div>
    <div class="rdtext ${prose?'prose k-'+t.kind:'dialog'}${state.rdPy===false?' nopy':''}${state.rdEn?' showen':''}" id="rdtext" data-nosay>
      ${t.lines.map((l,li)=>{const a=l.sp&&av.get(l.sp[0]);
        return `<div class="rdline${a?'':' nosp'}" data-li="${li}">${a?`<span class="rdav c${a[1]}" aria-hidden="true" lang="zh-Hans">${esc(rdZh(a[0]))}</span>`:''}
          <div class="rdbody">${a?`<span class="rdsp"><span class="han">${esc(rdZh(l.sp[0]))}</span> <span class="pyl">${esc(l.sp[1])}</span></span>`:''}<div class="rdzh ruby">${rdLineHtml(l.w,t.l,li)}</div><p class="rden" data-noi18n lang="en">${esc(l.en)}</p></div>
          <button class="rdlp" type="button" data-lp="${li}" aria-label="Play line">${PLAY}</button></div>`}).join('')}
    </div>
    <p class="hint rdkey"><span class="rdnewk">New word</span> <span>underlined: new in this lesson. Tap any word for its meaning.</span></p>
    <p class="hint rdsrc">You'll find the original text in the textbook IC 1/1, Lesson ${t.l}.</p>
    <details class="rdgram"><summary>Grammar in this text</summary><ul data-noi18n lang="en">${t.grammar.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></details>
    <div class="startbar rdbar"><button class="btn ghost" id="rdread" type="button">${PLAY} Read it to me</button><button class="btn" id="rdq" type="button">Done · questions ›</button></div>`);
  const back=M().querySelector('.bar .back');back.removeAttribute('data-home');back.onclick=()=>reading();
  const box=$('rdtext');
  $('rdpy').onclick=()=>{state.rdPy=state.rdPy===false;saveState();$('rdpy').setAttribute('aria-pressed',String(state.rdPy));box.classList.toggle('nopy',!state.rdPy)};
  $('rden').onclick=()=>{state.rdEn=!state.rdEn;saveState();$('rden').setAttribute('aria-pressed',String(state.rdEn));box.classList.toggle('showen',state.rdEn)};
  M().querySelectorAll('[data-rsc]').forEach(b=>b.onclick=()=>{if(state.script===b.dataset.rsc)return;state.script=b.dataset.rsc;saveState();document.body.classList.toggle('trad',state.script==='t');const y=scrollY;rdRead(id);scrollTo(0,y)});
  M().querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>{state.rate=+b.dataset.rr;saveState();M().querySelectorAll('[data-rr]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)))});
  const playing=on=>{if(!$('rdall')||!$('rdread'))return;for(const b of [$('rdall'),$('rdread')]){b.classList.toggle('on',on);b.querySelector('svg').outerHTML=on?STOP:PLAY}
    $('rdall').lastChild.textContent=on?'Stop':'Whole text';$('rdread').lastChild.textContent=on?' Stop':' Read it to me'};
  const all=()=>{if(RD_PLAY){stopAudio();playing(false);box.querySelectorAll('.rdcur').forEach(e=>e.classList.remove('rdcur'));return}rdPlayLines(t,0,li=>{box.querySelectorAll('.rdline').forEach(e=>e.classList.toggle('rdcur',+e.dataset.li===li));
    const e=box.querySelector('.rdcur');if(e)e.scrollIntoView({block:'nearest',behavior:MOTION?'smooth':'auto'})},playing)};
  $('rdall').onclick=all;$('rdread').onclick=all;
  box.onclick=e=>{const p=e.target.closest('[data-lp]');if(p){stopAudio();sayText(t.lines[+p.dataset.lp].w.map(w=>w[0]).join(''));return}
    const w=e.target.closest('[data-w]');if(w){const [li,wi]=w.dataset.w.split(',').map(Number);rdPop(w,t.lines[li].w[wi],t.l)}};
  $('rdq').onclick=()=>{stopAudio();rdQuiz(id)};
  keyHandler=e=>{if(e.key==='Escape'&&document.querySelector('.rdpop'))rdPopClose()};
}
const STOP='<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="5" width="10" height="10" rx="1.5" fill="currentColor"/></svg>';
/* the whole text, line after line, in the app's voice and speed; each speaker a little higher or lower; stopAudio() ends it */
function rdPlayLines(t,from,onLine,onState){
  stopAudio();if(!('speechSynthesis' in window))return;const tok={};RD_PLAY=tok;let i=from;
  const sp=[...new Set(t.lines.map(l=>l.sp&&l.sp[0]).filter(Boolean))];
  const end=()=>{if(RD_PLAY===tok)RD_PLAY=null;onLine(-1);onState(false)};
  const next=()=>{if(RD_PLAY!==tok)return end();if(i>=t.lines.length)return end();const l=t.lines[i];onLine(i);
    const u=new SpeechSynthesisUtterance(l.w.map(w=>w[0]).join(''));u.lang='zh-CN';if(voice)u.voice=voice;u.rate=state.rate||.8;
    const k=l.sp?sp.indexOf(l.sp[0]):-1;u.pitch=k<0?1:[1,.8,1.2,.9][k%4];
    u.onend=u.onerror=()=>{if(RD_PLAY!==tok)return end();i++;setTimeout(next,350)};UTT=u;unmuteIOS();speechSynthesis.speak(u)};
  onState(true);next();
}
/* tap a word: what it is, its sound, and ☆ to put it among your flashcards (the same star as everywhere in the app) */
function rdPopClose(){const p=document.querySelector('.rdpop');if(p){p.remove();document.querySelectorAll('.rdw.on').forEach(b=>b.classList.remove('on'))}}
function rdPop(btn,w,lesson){
  rdPopClose();btn.classList.add('on');const x=rdItem(w),zh=rdZh(w[0]);sayText(x?said(x):w[0]);
  const lw=x?x.l:null,isNew=w[2]===+lesson,mean=x?x.en:w[4]==='name'?'a name':w[4]||'';
  const p=document.createElement('div');p.className='rdpop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Word');
  p.innerHTML=`<div class="rdph"><span class="han rdpz">${rdWordHtml(w).replace(/<small[^>]*>.*?<\/small>/g,'')}</span><span class="pyl rdpp">${pyHtml(x?x.p:w[1])}</span>
      <button class="rdpbtn" type="button" id="rdpsay" aria-label="Play">${PLAY}</button><button class="rdpbtn" type="button" id="rdpx" aria-label="Close">✕</button></div>
    <p class="meaning">${esc(mean)}</p>
    <p class="hint rdpl">${x?`<span>${LNAME(lw)}</span>${isNew?` · <span class="rdnewk">New word</span>`:''}`:w[4]==='name'?'<span>Not a course word: a name in this text.</span>':''}</p>
    ${x?`<button class="btn ghost rdstar" type="button" id="rdpst" aria-pressed="${starred(x)}"></button>`:''}`;
  document.body.appendChild(p);
  const lab=()=>{const on=starred(x);$('rdpst').setAttribute('aria-pressed',String(on));$('rdpst').textContent=on?'★ In your flashcards':'+ Add to flashcards ☆'};
  if(x){lab();$('rdpst').onclick=e=>{e.stopPropagation();toggleStar(x);lab()}}
  $('rdpsay').onclick=e=>{e.stopPropagation();x?speak(x):sayText(w[0])};$('rdpx').onclick=e=>{e.stopPropagation();rdPopClose()};
  // under the word, or above it when there is no room below; never wider than the screen
  const r=btn.getBoundingClientRect(),W=Math.min(320,innerWidth-24);p.style.width=W+'px';
  const left=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2)),h=p.offsetHeight,below=r.bottom+8+h<innerHeight-80;
  p.style.left=left+'px';p.style.top=(below?r.bottom+8:Math.max(8,r.top-8-h))+scrollY+'px';
  setTimeout(()=>document.addEventListener('click',function off(e){if(!p.isConnected){document.removeEventListener('click',off,true);return}
    if(!p.contains(e.target)&&!e.target.closest('.rdw')){rdPopClose();document.removeEventListener('click',off,true)}},true),0);
}

/* ---------- 3. questions: multiple choice in English, and gaps to fill from the text; all answered stamps the 读 seal ---------- */
function rdQuiz(id){
  rdPopClose();const t=RD.byId.get(id),qs=t.q.map(q=>({...q,ord:shuffle(q.o.map((o,i)=>i))})),first=qs.map(()=>null);let left=qs.length;
  open(bar(0,'','‹ Text')+`<div class="rdhead"><h2>${esc(t.title)}</h2><p class="muted">Questions on the text. Tap an answer; if it is wrong, try again.</p></div>
    <div class="rdqs" data-nosay>${qs.map((q,qi)=>`<section class="rdq" data-q="${qi}"><p class="rdqt"><b>${qi+1}</b> ${q.t==='mc'?`<span data-noi18n lang="en">${esc(q.q)}</span>`:`<span>Fill in the gap from the text:</span>`}</p>
      ${q.t==='gap'?`<div class="rdzh ruby rdgs">${rdLineHtml(q.w,t.l,-1,q.g)}</div>`:''}
      <div class="opts${q.t==='gap'?' chars':''} rdopts">${q.ord.map(i=>`<button class="opt${q.t==='gap'?' c':''}" type="button" data-o="${i}">${q.t==='gap'?`<span class="han">${esc(rdZh(q.o[i]))}</span>`:`<span data-noi18n lang="en">${esc(q.o[i])}</span>`}</button>`).join('')}</div>
      <p class="rdqfb" role="status" aria-live="polite"></p></section>`).join('')}</div>
    <div id="rdend"></div>`);
  const back=M().querySelector('.bar .back');back.removeAttribute('data-home');back.onclick=()=>rdRead(id);
  M().querySelectorAll('.rdgs .rdw').forEach(b=>b.disabled=true);
  M().querySelectorAll('.rdq').forEach(sec=>{const qi=+sec.dataset.q,q=qs[qi];
    sec.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(sec.classList.contains('answered')||b.classList.contains('is-bad'))return;
      const ok=+b.dataset.o===0;if(first[qi]===null)first[qi]=ok;b.classList.add(ok?'is-ok':'is-bad');
      const fb=sec.querySelector('.rdqfb');
      if(!ok){fb.className='rdqfb bad';fb.textContent='Not this one. Look at the text again.';return}
      sec.classList.add('answered');fb.className='rdqfb ok';fb.textContent=first[qi]?'Correct!':'Correct now.';
      if(q.t==='gap'){const g=sec.querySelector('.rdgs');g.innerHTML=rdLineHtml(q.w,t.l,-1);g.querySelectorAll('.rdw').forEach(x=>x.disabled=true);sayText(q.w.map(w=>w[0]).join(''))}
      if(--left===0)finish()})});
  function finish(){const was=rdDone(id),n=first.filter(Boolean).length,next=rdNext(id);rdStamp(id);
    $('rdend').innerHTML=`<div class="card rdres"><span class="stamp lg rdseal done${was?'':' fresh'}" aria-hidden="true" lang="zh-Hans"><span>读</span></span>
      <h3>${was?'Read again':'Read · seal stamped'}</h3><p>${n} / ${qs.length} right the first time</p>
      <div class="btns"><button class="btn ghost" id="rdlist" type="button">‹ All texts</button>${next?`<button class="btn" id="rdnext" type="button">Next text ›</button>`:''}</div></div>`;
    $('rdlist').onclick=()=>reading();if(next)$('rdnext').onclick=()=>rdRead(next.id);
    $('rdend').scrollIntoView({block:'center',behavior:MOTION?'smooth':'auto'});confetti()}
}
const rdNext=id=>{const all=[...RD.byId.values()],i=all.findIndex(t=>t.id===id);return all.slice(i+1).find(t=>!rdDone(t.id))||all.slice(i+1)[0]||null};
