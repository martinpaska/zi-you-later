/* ---------- Radicals (部首): every character of the course filed under its radical, the part a dictionary sorts it by.
   The radical of a character is its Unicode Unihan kRSUnicode value, in radicals.json (built by radicals/build.py, fetched
   the first time it is needed). Pick a radical to see every course character with it, by lesson; a character opens its
   details, drawn with the radical in the accent colour (radStrokes in the stroke data). ---------- */
let RADS=null,RADS_P=null;
function loadRadicals(){if(RADS)return Promise.resolve(RADS);
  return RADS_P||(RADS_P=fetch('radicals.json').then(r=>{if(!r.ok)throw new Error('radicals.json: '+r.status);return r.json()}).then(d=>(RADS=d)).catch(e=>{RADS_P=null;throw e}))}
// a character's radical: {n: '85', simp: true when it uses the simplified form of the radical (讠 for 言)}
function radOf(c){const v=RADS&&RADS.c[c],m=v&&v.match(/^(\d+)('?)/);return m?{n:m[1],simp:!!m[2]}:null}
const radOfItem=x=>radOf(hz(x))||radOf(x.s);
// the radical's forms: the Kangxi form first, then the others (simplified, the forms inside a character: 氵 for 水)
const radForms=n=>{const r=RADS.r[n];return [r[0],...r[2].split(' ').filter(Boolean)]};
// the radical as one character shows it: 讠 in 语, 言/訁 in 語, 水/氵 in 汉
const radLabel=(n,simp)=>{const r=RADS.r[n];return simp&&r[1]?r[1]:radForms(n).filter(f=>f!==r[1]).slice(0,2).join('/')};
// the course characters by radical, each character once (in its first lesson): Map radical -> items
function radGroups(){const seen=new Set(),g=new Map();
  for(const x of CH){const c=hz(x);if(seen.has(c))continue;seen.add(c);const r=radOfItem(x);if(!r)continue;if(!g.has(r.n))g.set(r.n,[]);g.get(r.n).push(x)}
  return g}
// the lessons up to where you are on Your path
const radUpTo=()=>LESSONS.indexOf(nextLesson());
const radHad=x=>LESSONS.indexOf(x.l)<=radUpTo();
/* a character drawn from its stroke data, the radical's strokes in the accent colour (null: no stroke data, or Make Me a
   Hanzi files it under another radical than Unihan, see "nc" in radicals.json) */
function radSvg(c,cls='rsvg'){const d=STROKES&&STROKES[c];if(!d)return null;const rs=new Set(RADS&&RADS.nc.includes(c)?[]:d.radStrokes||[]);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const st of d.strokes){const n=st.match(/-?\d+(?:\.\d+)?/g).map(Number);for(let i=0;i+1<n.length;i+=2){const x=n[i],y=n[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  // centred in its square like the stroke-order drawings (hwCreate)
  return `<svg class="${cls}" viewBox="0 0 1024 1024" aria-hidden="true" focusable="false"><g transform="translate(${Math.round(512-(x0+x1)/2)} ${Math.round(512+(y0+y1)/2)}) scale(1 -1)">${d.strokes.map((p,i)=>`<path d="${p}"${rs.has(i)?' class="rs"':''}/>`).join('')}</g></svg>`}

/* Chinese 1 only: the radical of each character shown on the back of a flashcard and while writing, and drawn in the accent colour */
const radOn=()=>PACK==='cin1';
const radColor=c=>radOn()&&!(RADS&&RADS.nc.includes(c))?(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||null):null;
// "说 讠 speech": a character, its radical and the meaning of the radical
function radChipHtml(c){const r=radOf(c);if(!r)return '';const R=RADS.r[r.n];
  return `<span class="crad"><span class="han" lang="zh-Hans">${esc(c)}</span><span class="rarr" aria-hidden="true">›</span><span class="han rac" lang="zh-Hans">${esc(radLabel(r.n,r.simp))}</span><span class="ren" data-noi18n>${esc(R[4].split(/[;,]/)[0])}</span></span>`}
// placeholders are filled once radicals.json is there: the back of a card (a row for a word) and the writing screen (one character)
const radRowHtml=x=>radOn()?`<span class="cradrow" data-radw="${esc(hz(x))}"></span>`:'';
function radFill(root){if(!radOn())return;const els=(root||document).querySelectorAll('[data-radw]:empty,[data-radc]:empty');if(!els.length)return;
  loadRadicals().then(()=>els.forEach(el=>{if(!el.isConnected)return;const cs=el.dataset.radw!=null?[...el.dataset.radw].filter(isHan):[el.dataset.radc];
    el.innerHTML=cs.map(radChipHtml).join('');el.hidden=!el.innerHTML})).catch(()=>{})}
// "Radical: 氵 water › 28 more characters" under "Built from" in a character's details
function radLinkHtml(x){
  if(!RADS){loadRadicals().then(()=>document.querySelectorAll('.radlink[data-radof]').forEach(el=>{const y=BYKEY.get(el.dataset.radof);if(y)el.outerHTML=radLinkHtml(y)})).catch(()=>{});
    return `<p class="radlink" data-radof="${esc(x.k)}"></p>`}
  const r=radOfItem(x);if(!r)return '';const R=RADS.r[r.n],n=(radGroups().get(r.n)||[]).filter(y=>y.k!==x.k&&hz(y)!==hz(x)).length;
  return `<p class="radlink"><button class="link" type="button" data-radgo="${r.n}"><span>Radical:</span> <span class="han" lang="zh-Hans">${esc(radLabel(r.n,r.simp))}</span> <span data-noi18n>${esc(R[4])}</span> <span>${n?`› ${n} more ${n===1?'character':'characters'}`:'› Radicals'}</span></button></p>`}
// a character's details: "Built from" where its parts are known (COMP, js/data-chars.js), else just its radical
function charPartsHtml(x){const c=hz(x);return COMP[c]||COMP[x.s]||COMP[x.t]||PICT[x.s]?partsHtml(x):`<div class="ex"><span class="eyebrow">Radical</span>${radLinkHtml(x)}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-radgo]');if(!b||b.closest('#rgrid'))return;e.preventDefault();e.stopPropagation();
  document.querySelectorAll('.wsheet,.nsheet').forEach(s=>s.remove());document.body.style.overflow='';radicals(b.dataset.radgo)},true);

/* the screen: a grid of the radicals of the course, by how many characters have them or by strokes; a search and
   "Only lessons I've had" (up to where you are on Your path) */
function radicals(openN){
  const pref=Object.assign({sort:'n',had:false},store.get('ic-rad',{}));let q='';
  open(bar(0,'','‹ Home')+`<div class="rhead"><h2>Radicals</h2><p class="hint">A radical (部首) is the part of a character a dictionary files it under. It often hints at the meaning: 氵 water, 口 mouth, 讠 speech.</p>
    <div class="vsearch" role="search"><svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4 4"/></svg><input id="rq" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search: 氵, shui, water" aria-label="Search radicals by radical, pinyin or meaning"><button id="rqx" type="button" aria-label="Clear search" hidden>×</button></div>
    <div class="rtools"><div class="seg" role="group" aria-label="Order"><button type="button" data-rsort="n" aria-pressed="${pref.sort==='n'}">Most characters</button><button type="button" data-rsort="s" aria-pressed="${pref.sort==='s'}">By strokes</button></div>
      <div class="seg" role="group" aria-label="Lessons"><button type="button" data-rhad="0" aria-pressed="${!pref.had}">All lessons</button><button type="button" data-rhad="1" aria-pressed="${pref.had}">Only lessons I've had</button></div></div>
    <p class="hint rcount" id="rcount" aria-live="polite">Loading the radicals…</p></div><div class="rgrid" id="rgrid"></div>`);
  const save=()=>store.set('ic-rad',pref);
  let G=null;
  function body(){if(!G||!$('rgrid'))return;
    const lo=q.trim().toLowerCase().normalize('NFC'),han=[...lo].filter(c=>isHan(c)||/[⺀-⿟]/.test(c)),qp=lo&&!han.length?vPy(lo):null,tones=/[1-5āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(lo);
    const hit=n=>{if(!lo)return true;const R=RADS.r[n];
      if(han.length)return han.some(c=>radForms(n).includes(c)||(radOf(c)||{}).n===n);
      const p=vPy(R[3]);if(qp.b&&(tones?p.n===qp.n||p.n.startsWith(qp.n):p.b.startsWith(qp.b)))return true;
      return lo.length>1&&R[4].toLowerCase().split(/[;,]\s*|\s+/).some(w=>w.startsWith(lo))};
    const rows=[...G].map(([n,a])=>[n,pref.had?a.filter(radHad):a]).filter(([n,a])=>a.length&&hit(n));
    rows.sort(pref.sort==='s'?(a,b)=>RADS.r[a[0]][5]-RADS.r[b[0]][5]||a[0]-b[0]:(a,b)=>b[1].length-a[1].length||a[0]-b[0]);
    const nch=rows.reduce((s,r)=>s+r[1].length,0);
    $('rcount').textContent=T_(rows.length?`${rows.length} radicals · ${nch} characters`:'No radical found. Try a radical (氵), its pinyin (shui) or an English meaning (water).');
    $('rgrid').innerHTML=rows.map(([n,a])=>{const R=RADS.r[n],o=radForms(n).slice(1,3);
      return `<button class="rtile" type="button" data-radgo="${n}" aria-label="${esc(R[0]+' '+R[3]+', '+R[4])}"><span class="rz han" lang="zh-Hans">${esc(R[0])}${o.length?`<span class="rvar">${o.map(esc).join(' ')}</span>`:''}</span><span class="rpy">${pyHtml(R[3])}</span><span class="ren" data-noi18n>${esc(R[4])}</span><small>${esc(T_(`${a.length} ${a.length===1?'character':'characters'}`))}</small></button>`}).join('')}
  M().querySelectorAll('[data-rsort]').forEach(b=>b.onclick=()=>{pref.sort=b.dataset.rsort;save();M().querySelectorAll('[data-rsort]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));body()});
  M().querySelectorAll('[data-rhad]').forEach(b=>b.onclick=()=>{pref.had=b.dataset.rhad==='1';save();M().querySelectorAll('[data-rhad]').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));body()});
  let tm=null;$('rq').oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{q=$('rq').value;$('rqx').hidden=!q;body()},120)};
  $('rq').onkeydown=e=>{if(e.key==='Escape'&&$('rq').value){e.preventDefault();$('rq').value='';q='';$('rqx').hidden=true;body()}else if(e.key==='Enter')$('rq').blur()};
  $('rqx').onclick=()=>{$('rq').value='';q='';$('rqx').hidden=true;body();$('rq').focus()};
  $('rgrid').onclick=e=>{const b=e.target.closest('[data-radgo]');if(b)radSheet(b.dataset.radgo,pref)};
  loadRadicals().then(()=>{if(!$('rgrid'))return;G=radGroups();body();if(openN&&G.has(openN))radSheet(openN,pref)})
    .catch(()=>{if($('rcount'))$('rcount').textContent=T_('The radicals could not be loaded. Check your connection and try again.')});
}

/* one radical: big, its forms, what it usually signals, and every course character with it, by lesson */
function radSheet(n,pref,all){
  const R=RADS.r[n],a=radGroups().get(n)||[],had=pref&&pref.had&&!all,shown=had?a.filter(radHad):a,later=a.length-shown.length;
  const ls=LESSONS.filter(l=>shown.some(x=>x.l===l)),list=ls.flatMap(l=>shown.filter(x=>x.l===l));
  const forms=radForms(n).slice(1);
  const cell=(x,i)=>`<button class="cell m${mastery(x)}" type="button" data-ri="${i}" title="${esc(x.p+' · '+short(x.en))}" aria-label="${esc(hz(x)+' '+x.p+', '+x.en)}">${starred(x)?'<span class="st">★</span>':''}<span class="han" data-rc="${esc(hz(x))}">${hzHtml(x)}</span><small>${pyHtml(x.p)}</small></button>`;
  document.querySelectorAll('.nsheet.rsheet').forEach(s=>s.remove());
  const saved=keyHandler,sh=document.createElement('div');sh.className='nsheet rsheet';
  sh.innerHTML=`<div class="npanel" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="rst"><div class="nhead"><span class="ngrab" aria-hidden="true"></span>
    <button class="nclose" id="rsx" type="button">${T_('Close')}</button><span></span><span></span></div>
    <div class="nbody"><div class="rsh"><span class="big han rbig" lang="zh-Hans">${esc(R[0])}</span><div><h2 id="rst"><span class="han" lang="zh-Hans">${esc(R[0])}</span> <span class="rpy">${pyHtml(R[3])}</span> · <span data-noi18n>${esc(R[4])}</span></h2>
      <p class="hint">${esc(T_(`Radical ${n} · ${R[5]} ${R[5]===1?'stroke':'strokes'}`))}</p>
      ${forms.length?`<p class="rforms"><span>${T_(forms.length===1?'Other form:':'Other forms:')}</span> ${forms.map(f=>`<span class="han" lang="zh-Hans">${esc(f)}</span>`).join(' ')}</p>`:''}</div></div>
      <p class="rnote" data-noi18n>${esc(R[6])}</p>
      <h3 class="rtitle">${esc(T_(shown.length===1?'1 character in this course':`${shown.length} characters in this course`))}</h3>
      ${ls.map(l=>`<section class="rles"><h4><span>${esc(T_(LNAME(l)))}</span> · <span>${esc(T_(LTITLE[l]||''))}</span> <span class="han" lang="zh-Hans">${LZH[l]||''}</span></h4><div class="grid">${shown.filter(x=>x.l===l).map(x=>cell(x,list.indexOf(x))).join('')}</div></section>`).join('')}
      ${!shown.length?`<p class="hint">${T_('None in the lessons you have had yet.')}</p>`:''}
      ${later?`<button class="btn ghost" id="rsall" type="button">${esc(T_(`Show the later lessons too (${later})`))}</button>`:''}</div></div>`;
  document.body.appendChild(sh);document.body.style.overflow='hidden';sheetFocus(sh);
  const close=()=>{sh.remove();if(!document.querySelector('.wsheet,.nsheet'))document.body.style.overflow='';keyHandler=saved;if(sh._back&&sh._back.isConnected)sh._back.focus()};
  sh.onclick=e=>{if(e.target===sh)return close();const c=e.target.closest('[data-ri]');if(c){infoSheet(list,+c.dataset.ri,{rad:true});return}};
  $('rsx').onclick=close;if($('rsall'))$('rsall').onclick=()=>{close();radSheet(n,pref,true)};
  keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();close()}};
  // the characters drawn with the radical in the accent colour, once the stroke data is there
  const draw=()=>{if(!sh.isConnected)return;sh.querySelectorAll('[data-rc]').forEach(el=>{const s=radSvg(el.dataset.rc);if(s)el.innerHTML=s})};
  STROKES?draw():loadStrokes().then(draw).catch(()=>{});
}
