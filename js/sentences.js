/* ---------- Sentences ---------- */
function sentences(){
  const list=ST.filter(s=>state.sel.has(s.l));
  open(bar(0,list.length+' sentences')+`<div class="card"><h2>Sentences from the selected lessons</h2><p class="muted">${HSK?{hsk1:'Each sentence uses only HSK 1 words.',hsk2:'Each sentence uses only HSK 1 and 2 words.',hsk3:'Each sentence uses only HSK 1–3 words.'}[PACK]:'Each sentence uses only vocabulary the textbook has introduced by that lesson.'}</p>
    <div class="btns"><button class="btn ghost" id="sb">Build sentences</button><button class="btn ghost" id="st">Translate into Chinese</button><button class="btn ghost" id="sl">Build from listening</button></div></div>`);
  $('sb').onclick=()=>build(list,false);$('st').onclick=()=>translate(list);$('sl').onclick=()=>build(list,true);
}
const isPunct=c=>/^(?:[，。？！、,.?!／“”：]|—+)$/.test(c);
/* a sentence's optional note (Grammar 1 – tests), shown small under the answer; o.back/o.label: where the round's end leads back to */
const noteHtml=s=>s.note?`<p class="hint snote" data-noi18n>${esc(s.note)}</p>`:'';
const doneBack=o=>o.back?`<button class="btn ghost" id="sdb">${esc(o.label)}</button>`:'<button class="btn ghost" data-home>‹ Home</button>';
const doneBackOn=o=>{if(o.back)$('sdb').onclick=o.back};
/* sentence building: drag a piece of your answer to another place, or drag a piece from the bank straight to a place
   in the answer (a tap still adds a piece at the end, or sends it back). picked holds bank indexes (data-j) and is
   mutated in place; render() redraws; onChange() runs before every change (e.g. to clear red/green marks). */
function dragReorder(ar,picked,render,locked,bk,onChange){
  let drag=null,just=false;
  const ins=(x,y,skip)=>{const cs=[...ar.querySelectorAll('.chunk')].filter(c=>c!==skip);let k=0;for(const c of cs){const r=c.getBoundingClientRect();if(y>r.bottom||(y>=r.top&&x>r.left+r.width/2))k++}return [k,cs]};
  const near=(x,y)=>{const r=ar.getBoundingClientRect();return x>=r.left-24&&x<=r.right+24&&y>=r.top-40&&y<=r.bottom+40};
  const off=()=>{window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp)};
  const onMove=e=>{if(!ar.isConnected)return off();if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.on){if(Math.hypot(dx,dy)<8)return;drag.on=true;drag.b.classList.add('dragging');try{drag.b.setPointerCapture(e.pointerId)}catch(_){}}
    e.preventDefault();drag.b.style.transform=`translate(${dx}px,${dy}px)`;
    ar.querySelectorAll('.chunk').forEach(c=>c.classList.remove('dropl'));ar.classList.remove('dropend');drag.k=null;
    if(drag.from==='bank'&&!near(e.clientX,e.clientY))return;
    const [k,cs]=ins(e.clientX,e.clientY,drag.from==='row'?drag.b:null);if(cs[k])cs[k].classList.add('dropl');else ar.classList.add('dropend');drag.k=k};
  const onUp=e=>{if(!ar.isConnected)return off();if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;
    ar.querySelectorAll('.chunk').forEach(c=>c.classList.remove('dropl'));ar.classList.remove('dropend');
    if(!d.on)return;just=true;setTimeout(()=>just=false,0);d.b.classList.remove('dragging');d.b.style.transform='';
    if(onChange)onChange();
    if(d.from==='row'){const v=picked.splice(d.n,1)[0];picked.splice(d.k??d.n,0,v)}
    else if(d.k!=null)picked.splice(d.k,0,d.j);
    render()};
  ar.addEventListener('pointerdown',e=>{const b=e.target.closest('.chunk');if(!b||(locked&&locked()))return;drag={from:'row',b,n:+b.dataset.n,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
  if(bk)bk.addEventListener('pointerdown',e=>{const b=e.target.closest('.chunk');if(!b||(locked&&locked())||picked.includes(+b.dataset.j))return;drag={from:'bank',b,j:+b.dataset.j,x:e.clientX,y:e.clientY,on:false,id:e.pointerId}});
  window.addEventListener('pointermove',onMove,{passive:false});window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  return {dragged:()=>just};
}
/* the end mark of a sentence (？ for questions), shown fixed at the end of the row where you build it */
const endMark=(zh,en)=>{const l=zh&&zh.length?zh[zh.length-1]:'';if(isPunct(l))return {'?':'？','!':'！','.':'。',',':'，'}[l]||l;return /\?\s*$/.test(en||'')?'？':/!\s*$/.test(en||'')?'！':'。'};
function rubyHtml(s){const z=sentHz(s);
  // one pinyin syllable above each character, so every chunk sits on the same line
  const cell=(p,c)=>`<span class="rb"><small>${p}</small><span class="han">${esc(c)}</span></span>`;
  // punctuation stays attached to the word before it, so it never wraps onto a line alone
  const g=[];z.forEach((c,i)=>{if(isPunct(c)&&g.length){g[g.length-1]+=cell('&nbsp;',c);return}
    const ch=[...c],sy=(s.py[i]||'').match(SYL)||[];
    g.push(isPunct(c)?cell('&nbsp;',c):ch.length>1&&ch.length===sy.length?ch.map((h,j)=>cell(pyHtml(sy[j]),h)).join(''):cell(pyHtml(s.py[i]),c))});
  return `<div class="ruby">${g.map(x=>`<span class="rw">${x}</span>`).join('')}</div>`}
function build(list,listen,o={}){
  // Build from listening while listening is off: the round ends politely, with Build sentences (no sound) as the way on
  const stop=()=>listenStop(()=>build(list,true,o),'<button class="btn ghost" id="nlbs" type="button">Build sentences instead</button>');
  if(listen&&!listenOn()){stop();$('nlbs').onclick=()=>build(list,false,o);return}
  const qs=shuffle(list).slice(0,8);let qi=0,score=0;
  function draw(){
    if(qi>=qs.length)return finish();
    const s=qs[qi],z=sentHz(s),words=z.map((c,i)=>({c,i})).filter(w=>!isPunct(w.c)),bank=shuffle(words);let picked=[];
    open(tallyBar(qi-score,score,qs.length,(qi+1)+' / '+qs.length)+(listen&&!$('noVoice').hidden?`<p class="notice">This browser has no Chinese voice, so you may not hear the sentence. Try Build sentences instead.</p>`:'')+`<div class="card top-align"><p class="eyebrow">${listen?'Listen and build':'Build the sentence'} · ${s.ln||LNAME(s.l)}</p>
      ${listen?`<button class="play huge" id="sp">${PLAY}Play sentence</button>`:`<p class="meaning" style="font-size:1.25rem;font-weight:700">${esc(s.en)}</p><button class="play" id="sp">${PLAY}Hint: listen</button>`}
      <div class="ansrow" id="ar" aria-label="Your sentence" data-end="${endMark(z,s.en)}"></div><div class="bank" id="bk">${bank.map((w,j)=>`<button class="chunk han" data-j="${j}">${esc(w.c)}</button>`).join('')}</div>
      <div class="btns"><button class="btn ghost" id="clr">Clear</button><button class="btn" id="chk" disabled>Check</button></div>${listen?nlBtn():''}<div id="fb" role="status" aria-live="polite" style="width:100%"></div></div>`);
    $('sp').onclick=()=>speakSent(s);if(listen){const sp=$('sp');setTimeout(()=>{if(sp.isConnected)speakSent(s)},250);$('nolisten').onclick=()=>{listenPause();stop();$('nlbs').onclick=()=>build(list,false,o)}}
    let tries=0,locked=false,marks=null;
    const renderAns=()=>{$('ar').innerHTML=picked.map((j,n)=>`<button class="chunk han${marks?(marks[n]?' cok':' cbad'):''}" data-n="${n}">${esc(bank[j].c)}</button>`).join('');
      M().querySelectorAll('#bk .chunk').forEach(b=>b.classList.toggle('used',picked.includes(+b.dataset.j)));$('chk').disabled=locked||picked.length!==bank.length};
    const dr=dragReorder($('ar'),picked,renderAns,()=>locked,$('bk'),()=>{marks=null});
    $('bk').onclick=e=>{const b=e.target.closest('.chunk');if(!b||locked||dr.dragged()||picked.includes(+b.dataset.j))return;marks=null;picked.push(+b.dataset.j);renderAns()};
    // tap a piece in your sentence to send it back; drag it to move it
    $('ar').onclick=e=>{const b=e.target.closest('.chunk');if(!b||locked||dr.dragged())return;marks=null;picked.splice(+b.dataset.n,1);renderAns()};
    $('clr').onclick=()=>{if(locked)return;picked.length=0;marks=null;renderAns()};
    const reveal=ok=>{locked=true;renderAns();speakSent(s);if($('nolisten'))$('nolisten').remove();
      $('fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}"><h3>${ok?(tries===1?'Correct!':'Correct now!'):'The sentence is:'}</h3>${rubyHtml(s)}<p>${esc(s.en)}</p>${noteHtml(s)}<button class="btn" id="nx">${qi<qs.length-1?'Next ›':'See result'}</button></div>`;
      $('nx').onclick=()=>{qi++;draw()};keyHandler=e=>{if(e.key==='Enter')$('nx').click()}};
    $('chk').onclick=()=>{if(locked)return;tries++;
      const got=picked.map(j=>bank[j].c),want=words.map(w=>w.c),ok=got.join('')===want.join('');
      if(ok){if(tries===1)score++;return reveal(true)}
      marks=got.map((c,n)=>c===want[n]);renderAns();
      $('fb').innerHTML=`<div class="fb bad"><h3>Not quite.</h3><p>Pieces in red are in the wrong place. Drag them to fix the order, or tap one to send it back, then check again.</p><div class="btns"><button class="btn ghost" id="sa">Show answer</button></div></div>`;
      $('sa').onclick=()=>reveal(false)};
  }
  function finish(){open(bar(100,qs.length+' / '+qs.length)+`<div class="card"><p class="eyebrow">Sentences done</p><span class="score">${score} / ${qs.length}</span><p>${score===qs.length?'Every sentence right.':'Try the ones you missed again, or switch to Build from listening.'}</p><div class="btns">${doneBack(o)}<button class="btn" id="ag">Again</button></div></div>`);doneBackOn(o);$('ag').onclick=()=>build(list,listen,o)}
  draw();
}
function translate(list,o={}){
  const qs=shuffle(list).slice(0,8);let qi=0,score=0,how=store.get('ic-tmode','han');
  const strip=t=>[...t.normalize('NFC')].filter(isHan).join('');
  const toSimp=t=>{const back={};for(const k in T2)back[T2[k]]=k;return [...t].map(c=>back[c]||c).join('')};
  // mark each typed character as matching the answer or not (longest common subsequence)
  function diff(a,b){const A=[...a],B=[...b],L=Array.from({length:A.length+1},()=>new Array(B.length+1).fill(0));
    for(let i=A.length-1;i>=0;i--)for(let j=B.length-1;j>=0;j--)L[i][j]=A[i]===B[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
    let i=0,j=0,out='';while(i<A.length&&j<B.length){if(A[i]===B[j]){out+=`<span class="dok">${esc(A[i])}</span>`;i++;j++}else if(L[i+1][j]>=L[i][j+1]){out+=`<span class="dbad">${esc(A[i])}</span>`;i++}else{out+=`<span class="dmiss">${esc(B[j])}</span>`;j++}}
    while(i<A.length)out+=`<span class="dbad">${esc(A[i++])}</span>`;while(j<B.length)out+=`<span class="dmiss">${esc(B[j++])}</span>`;return out}
  /* Draw mode: one slot per character of the answer (punctuation is already there). Draw a character on the pad; after each
     pen-up the recogniser suggests characters (the best guess first); a tap on one puts it into the red slot. 💡 Outline shows the slot's character faintly, its stroke count and where the next stroke starts. */
  const PADV=62;   // the pad's margin in stroke-data units (1024 = the character's square), as hwCreate pads a drawing by 6%
  const charsOf=s=>{const out=[];sentHz(s).forEach((w,i)=>{const ch=[...w],sy=(s.py[i]||'').match(SYL)||[];
    ch.forEach((c,j)=>out.push({c,han:isHan(c),py:isHan(c)?(ch.length===sy.length?sy[j]:ch.length===1?s.py[i]||'':''):''}))});return out};
  // a stroke of the stroke data, by direction: the name a teacher would use for it
  function strokeKind(m){const a=m[0],b=m[m.length-1],dx=b[0]-a[0],dy=a[1]-b[1];let L=0,dev=0;const ch=Math.hypot(dx,dy)||1;
    for(let i=1;i<m.length;i++)L+=Math.hypot(m[i][0]-m[i-1][0],m[i][1]-m[i-1][1]);
    for(const p of m)dev=Math.max(dev,Math.abs((p[0]-a[0])*dy-(a[1]-p[1])*dx)/ch);
    if(L<170)return ['点 diǎn','dot'];if(dev>ch*.28&&dev>90)return ['折 zhé','with a turn'];
    const g=Math.atan2(dy,dx)*180/Math.PI;
    if(g<-20&&g>=-80)return ['提 tí','rising to the right'];if(g>=-20&&g<=20)return ['横 héng','horizontal, left to right'];
    if(g>20&&g<=68)return ['捺 nà','falling to the right'];if(g>68&&g<=112)return ['竖 shù','vertical, top to bottom'];
    if(g>112&&g<=180)return ['撇 piě','falling to the left'];return ['横 héng','horizontal, left to right']}
  const resample=(p,N=10)=>{let L=0;const d=[0];for(let i=1;i<p.length;i++){L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);d.push(L)}
    const out=[];for(let t=0;t<N;t++){const at=L*t/(N-1);let i=1;while(i<p.length-1&&d[i]<at)i++;if(p.length<2){out.push(p[0]);continue}
      const a=p[i-1],b=p[i],f=d[i]>d[i-1]?(at-d[i-1])/(d[i]-d[i-1]):0;out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return out};
  const box=d=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const st of d.strokes){const n=st.match(/-?\d+(?:\.\d+)?/g).map(Number);for(let i=0;i+1<n.length;i+=2){const x=n[i],y=n[i+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    return [Math.round(512-(x0+x1)/2),Math.round(512+(y0+y1)/2)]};
  const strokeData=c=>STROKES&&(STROKES[c]||STROKES[toSimp(c)]);
  // a slot's handwriting as a small picture, scaled from the pad it was drawn on
  function thumb(cv,h){const S=46,k=devicePixelRatio||1;cv.width=cv.height=S*k;const g=cv.getContext('2d');if(!h||!h.st.length)return;
    const f=S/h.w;g.setTransform(k*f,0,0,k*f,0,0);g.strokeStyle=getComputedStyle(cv).color||'#24325c';g.lineWidth=Math.max(2.4/f,Math.max(4,h.w/40)*1.15);g.lineCap=g.lineJoin='round';
    for(const st of h.st){g.beginPath();st.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(st.length===1)g.lineTo(st[0][0]+.1,st[0][1]);g.stroke()}}
  function drawPad(inp,s,D){
    const cv=$('tcv'),pad=$('tpad'),cd=$('tcands'),sl=$('tslots'),cells=D.cells;let strokes=[],cur=null,flash=-1;
    // the pad takes the height that is left on the screen, so the suggestions, the tools and Check stay in view (150–320px)
    const size=()=>{const card=pad.closest('.card'),below=['tcands','ttools','tbar'].map(id=>{const e=$(id)||M().querySelector('.'+id);return e?e.offsetHeight:0}).reduce((a,b)=>a+b,0);
      const top=pad.getBoundingClientRect().top+scrollY,room=innerHeight-top-below-44,wide=card?card.clientWidth-36:300;
      pad.style.width=Math.round(Math.max(200,Math.min(320,wide,room)))+'px'};
    const fit=()=>{const r=pad.getBoundingClientRect(),k=devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;paint()};
    const onResize=()=>{if(!pad.isConnected){removeEventListener('resize',onResize);return}size();fit()};addEventListener('resize',onResize);
    const paint=()=>{const g=cv.getContext('2d'),k=cv.width/(pad.clientWidth||1);g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,cv.width,cv.height);
      const ink=getComputedStyle(pad).color,bad=getComputedStyle(document.documentElement).getPropertyValue('--bad').trim()||'#b3261e';
      g.lineWidth=Math.max(4,pad.clientWidth/40);g.lineCap=g.lineJoin='round';
      strokes.concat(cur?[cur]:[]).forEach((st,i)=>{g.strokeStyle=i===flash?bad:ink;g.beginPath();st.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));if(st.length===1)g.lineTo(st[0][0]+.1,st[0][1]);g.stroke()})};
    const filled=()=>cells.filter(x=>x.han&&x.got).length,firstEmpty=from=>{const hs=cells.map((x,k)=>k).filter(k=>cells[k].han);return hs.find(k=>k>from&&!cells[k].got)??hs.find(k=>!cells[k].got)??-1};
    const slots=()=>{inp.value=cells.filter(x=>x.han).map(x=>x.got||'').join('');
      sl.innerHTML=cells.map((x,k)=>x.han?`<button type="button" class="tslot${k===D.cur?' now':''}${x.got?' full':''}" data-k="${k}" aria-label="${x.got?esc(x.got):'Empty'}"${k===D.cur?' aria-current="true"':''}><span class="han">${esc(x.got||'')}</span>${D.outl&&k===D.cur?`<small class="py">${pyHtml(x.py)}</small>`:''}</button>`:`<span class="tslot tpun han" aria-hidden="true">${esc(x.c)}</span>`).join('');
      $('tchk').disabled=!filled()};
    sl.onclick=e=>{const b=e.target.closest('.tslot[data-k]');if(!b||inp.disabled)return;D.cur=+b.dataset.k;clear();slots();ghost()};
    // 💡 Outline: the slot's character, very faint, the stroke count, a dot where the next stroke starts and what kind of stroke it is
    const ghost=()=>{const gh=$('tghost'),cnt=$('tscount'),tip=$('ttip'),x=cells[D.cur],d=D.outl&&x&&strokeData(x.c);
      if(!d){gh.innerHTML='';cnt.hidden=tip.hidden=true;return}
      const [tx,ty]=box(d),n=strokes.length,N=d.strokes.length,m=d.medians[n];
      gh.innerHTML=`<g transform="translate(${tx} ${ty}) scale(1 -1)"><g class="tgc">${d.strokes.map(p=>`<path d="${p}"/>`).join('')}</g>${m?`<circle class="tgdot" cx="${m[0][0]}" cy="${m[0][1]}" r="34"/>`:''}</g>`;
      cnt.hidden=false;cnt.textContent=`${Math.min(n,N)}/${N} strokes`;
      if(m){const [zh,en]=strokeKind(m);tip.hidden=false;tip.innerHTML=`<span>Next stroke:</span> <b class="han">${zh}</b> <span>${en}</span>`}else tip.hidden=true};
    // does the stroke just drawn follow the stroke it should be? (a forgiving check: it only flags a clear miss)
    const offTrack=()=>{const x=cells[D.cur],d=D.outl&&x&&strokeData(x.c),i=strokes.length-1;if(!d||!d.medians[i])return false;
      const [tx,ty]=box(d),W=pad.clientWidth,f=(1024+2*PADV)/W,u=resample(strokes[i].map(([px,py])=>[px*f-PADV-tx,ty-(py*f-PADV)])),v=resample(d.medians[i]);
      let e=0;for(let j=0;j<u.length;j++)e+=Math.hypot(u[j][0]-v[j][0],u[j][1]-v[j][1]);return e/u.length>230};
    const clear=()=>{strokes=[];flash=-1;paint();suggest()};
    const put=c=>{if(inp.disabled)return;if(D.cur<0)D.cur=firstEmpty(-1);if(D.cur<0){clear();return}
      const x=cells[D.cur];x.got=c;x.hw={st:strokes.slice(),w:pad.clientWidth};D.cur=firstEmpty(D.cur);clear();slots();ghost()};
    const suggest=()=>{if(!strokes.length||!STROKES){cd.innerHTML=`<span class="hint">${D.cur<0?'Every box is filled. Check, or tap a box to redraw it.':'Draw a character, then tap it here to put it into the red box.'}</span>`;return}
      const r=recognise(strokes,recCands(),STROKES,6).map(c=>state.script==='t'?T2[c]||c:c).filter((c,i,a)=>a.indexOf(c)===i);
      cd.innerHTML=r.map((c,i)=>`<button type="button" class="chunk han${i?'':' tbest'}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
      cd.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>put(b.dataset.c))};
    const at=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
    // iOS: a long press on the pad would select text (and the selection spreads over the slots) or open the callout
    const noTouch=e=>{if(e.cancelable)e.preventDefault()};['touchstart','touchmove'].forEach(t=>cv.addEventListener(t,noTouch,{passive:false}));
    cv.oncontextmenu=noTouch;
    cv.onpointerdown=e=>{if(inp.disabled)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}flash=-1;cur=[at(e)];paint()};
    cv.onpointermove=e=>{if(!cur)return;const p=at(e),q=cur[cur.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>1.5){cur.push(p);paint()}};
    cv.onpointerup=cv.onpointercancel=()=>{if(!cur)return;strokes.push(cur);cur=null;
      if(offTrack()){flash=strokes.length-1;setTimeout(()=>{if(flash>=0){flash=-1;paint()}},700)}paint();suggest();ghost()};
    $('tundo').onclick=()=>{if(inp.disabled)return;strokes.pop();flash=-1;paint();suggest();ghost()};
    $('tclr').onclick=()=>{if(inp.disabled)return;clear();ghost()};
    $('tdel').onclick=()=>{if(inp.disabled)return;const hs=cells.map((x,k)=>k).filter(k=>cells[k].han&&cells[k].got);const k=hs.pop();
      if(k!=null){cells[k].got='';cells[k].hw=null;D.cur=k}clear();slots();ghost()};
    $('tout').onclick=()=>{if(inp.disabled)return;D.outl=!D.outl;$('tout').setAttribute('aria-pressed',D.outl);slots();ghost()};
    slots();size();fit();suggest();loadStrokes().then(()=>{if(pad.isConnected){suggest();ghost()}}).catch(()=>{});
  }
  /* the result of a drawn sentence: each character as you drew it over the right one, the first wrong one replayed stroke by stroke */
  function drawResult(D){const hs=D.cells.filter(x=>x.han),right=hs.filter(x=>x.got&&toSimp(x.got)===toSimp(x.c)).length,bad=hs.find(x=>!(x.got&&toSimp(x.got)===toSimp(x.c)));
    const pyOf=c=>{const y=CH.find(x=>x.s===toSimp(c));return y?y.p:''};
    const item=bad&&CH.find(x=>x.s===toSimp(bad.c));D.miss=hs.filter(x=>x.got&&toSimp(x.got)!==toSimp(x.c)).map(x=>CH.find(y=>y.s===toSimp(x.c))).filter(Boolean);
    return {right,n:hs.length,html:`<div class="ttiles" role="list">${hs.map((x,k)=>{const ok=x.got&&toSimp(x.got)===toSimp(x.c);return `<div class="ttile ${ok?'ok':'bad'}" role="listitem" aria-label="${esc(x.got||'–')} › ${esc(x.c)}"><canvas class="tthumb" data-t="${D.cells.indexOf(x)}" aria-hidden="true"></canvas><span class="han">${esc(x.c)}</span></div>`}).join('')}</div>
      ${bad?`<div class="twrong"><div class="twanim" id="twanim" data-c="${esc(bad.c)}"><span class="han">${esc(bad.c)}</span></div><div class="twtxt">
        <p>${bad.got?`<span class="han">${esc(bad.got)}</span> <span class="twpy">${pyHtml(pyOf(bad.got))}</span> – `:''}<span>the right one is</span> <span class="han">${esc(bad.c)}</span> <span class="twpy">${pyHtml(bad.py)}</span></p>
        ${radOn()&&strokeData(bad.c)?`<p class="wrad" data-radc="${esc(bad.c)}"></p>`:''}${item&&bad.got?`<p class="hint twsrs">↻ ${esc(bad.c)} goes into your character writing review.</p>`:''}
        <button type="button" class="link" id="twre">↻ Replay</button></div></div>`:''}`}}
  function drawResultOn(D){M().querySelectorAll('.tthumb').forEach(c=>thumb(c,D.cells[+c.dataset.t].hw));radFill(M());
    const el=$('twanim');if(!el||typeof HanziWriter==='undefined')return;const c=strokeData(el.dataset.c)?(STROKES[el.dataset.c]?el.dataset.c:toSimp(el.dataset.c)):null;if(!c)return;
    el.innerHTML='';const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim(),sz=el.clientWidth||96;
    const w=hwCreate(el,c,{width:sz,height:sz,padding:sz*.06,showCharacter:false,showOutline:true,strokeColor:css('--ink'),outlineColor:css('--outline')||css('--line'),radicalColor:radColor(c),strokeAnimationSpeed:1.2,delayBetweenStrokes:200,charDataLoader:(ch,ok,err)=>STROKES[ch]?ok(STROKES[ch]):err()});
    w.animateCharacter();$('twre').onclick=()=>{w.hideCharacter();w.animateCharacter()}}
  // again: the same sentence once more (Try again); having seen the answer, it is worth half a point at most
  function draw(again){
    if(qi>=qs.length)return finish();
    const s=qs[qi],z=sentHz(s),chunks=shuffle(z.map((c,i)=>({c,p:s.py[i]})).filter(w=>!isPunct(w.c)));let hint=0,got=0;
    const D=how==='draw'?{cells:charsOf(s),cur:-1,outl:false,seen:!!again}:null;if(D)D.cur=D.cells.findIndex(x=>x.han);
    open(tallyBar(qi-score,score,qs.length,(qi+1)+' / '+qs.length)+`<div class="card top-align${how==='draw'?' tdmode':''}"><p class="eyebrow">Translate into Chinese · ${s.ln||LNAME(s.l)}</p>
      <p class="meaning" style="font-size:1.25rem;font-weight:700">${esc(s.en)}</p>
      <div class="trow"><button class="play" id="tsp">${PLAY}Hint: listen</button>
      <div class="seg" role="group" aria-label="Answer with"><button data-how="han" aria-pressed="${how==='han'}">Characters</button><button data-how="py" aria-pressed="${how==='py'}">Pinyin</button><button data-how="draw" aria-pressed="${how==='draw'}">Draw</button></div></div>
      ${how==='draw'?`<input id="tin" type="hidden"><div class="tslots" id="tslots" role="group" aria-label="Your sentence"></div>
      <div class="tdraw"><div class="pad tpad" id="tpad"><svg class="guide" viewBox="0 0 100 100" aria-hidden="true"><g stroke="currentColor" stroke-opacity=".18" stroke-width=".6" stroke-dasharray="2 2" fill="none"><line x1="0" y1="50" x2="100" y2="50"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></g></svg><svg class="tghost" id="tghost" viewBox="${-PADV} ${-PADV} ${1024+2*PADV} ${1024+2*PADV}" aria-hidden="true"></svg><canvas id="tcv" aria-label="Drawing pad"></canvas>
        <span class="tscount" id="tscount" hidden></span></div></div>
      <p class="ttip" id="ttip" hidden></p>
      <div class="bank tcands" id="tcands" aria-label="Suggestions" aria-live="polite"></div>
      <div class="ttools" data-i18n-ctx="draw"><button type="button" class="btn ghost" id="tundo" aria-label="Undo stroke"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg><span>Stroke</span></button><button type="button" class="btn ghost" id="tclr" aria-label="Clear drawing"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span>Clear</span></button><button type="button" class="btn ghost" id="tdel" aria-label="Delete last character"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 5H9l-6 7 6 7h12z"/><path d="m12 9 6 6m0-6-6 6"/></svg><span>Char</span></button><button type="button" class="btn ghost" id="tout" aria-pressed="false" aria-label="Outline hint, half a point"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg><span>Outline</span></button>
        <details class="tmore" id="tmore"><summary class="btn ghost" aria-label="More"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></summary><div class="tmenu"><button type="button" id="th">Hint: the words</button><button type="button" id="tidk">Show answer</button></div></details></div>
      <div id="hintbox" class="bank" aria-live="polite"></div>`
      :`<div class="typein"><input id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${how==='han'?'zh':'en'}" placeholder="${how==='han'?'Type in Chinese, e.g. 你好':'e.g. ni3 hao3'}" aria-label="Your translation"></div>
      <p class="hint">${how==='han'?'Use your Chinese keyboard. Punctuation and spaces do not matter.':'Type tones as numbers 1–4 and ü as v. Spaces and punctuation do not matter.'}</p>
      <div id="hintbox" class="bank" aria-live="polite"></div>
      <div class="btns"><button class="btn ghost" id="th">Hint</button><button class="btn ghost" id="tidk">Show answer</button><button class="btn" id="tchk">Check</button></div>`}<div id="fb" role="status" aria-live="polite" style="width:100%"></div>${how==='draw'?'<div class="tbar" id="tbar"><button class="btn" id="tchk">Check</button></div>':''}</div>`);
    if($('tmore'))$('tmore').addEventListener('click',e=>{if(e.target.closest('.tmenu button'))$('tmore').open=false});
    const inp=$('tin');if(how==='draw')drawPad(inp,s,D);else inp.focus();
    $('tsp').onclick=()=>{if(!inp.disabled)hint=Math.max(hint,1);speakSent(s)};
    M().querySelectorAll('[data-how]').forEach(b=>b.onclick=()=>{how=b.dataset.how;store.set('ic-tmode',how);draw()});
    $('th').onclick=()=>{hint++;
      if(hint===1){$('hintbox').innerHTML=`<p class="hint" style="width:100%;text-align:center">Words to use, in mixed order:</p>`+chunks.map(w=>`<span class="chunk han hchunk" style="font-size:1.25rem">${esc(w.c)}${how==='py'?`<small>${pyHtml(w.p)}</small>`:''}</span>`).join('');if(how==='py')$('th').disabled=true}
      else{$('hintbox').insertAdjacentHTML('beforeend',`<p class="hint" style="width:100%;text-align:center">${pyHtml(s.py.join(' ').replace(/ ([,.?!])/g,'$1'))}</p>`);$('th').disabled=true}
      };
    const check=give=>{if(inp.disabled)return;const v=inp.value;let ok=false;const half=hint||(D&&(D.outl||D.seen));
      if(!give){if(how!=='py')ok=toSimp(strip(v))===strip(s.zh.join(''))&&strip(v).length>0;
        else ok=pyKey(v.replace(/[^\p{L}\p{N}]/gu,''))===pyKey(s.py.join(''))}
      inp.disabled=true;inp.classList.add(ok?'is-ok':'is-bad');got=ok?(half?.5:1):0;score+=got;
      speakSent(s);
      const R=D?drawResult(D):null;
      const yours=R?'':!give&&!ok&&v.trim()?(how!=='py'?`<p class="hint">Your answer, compared:</p><p class="han tdiff">${diff(strip(v),strip(z.join('')))}</p>`:`<p class="hint">You typed “${esc(v)}”.</p>`):'';
      const btns=`<div class="btns">${!ok&&!give&&v.trim()?'<button class="btn ghost" id="tovr">Mine is also right</button>':''}${D?'<button class="btn ghost" id="tagain">Try again</button>':''}<button class="btn" id="nx">${qi<qs.length-1?'Next ›':'See result'}</button></div>`;
      $('fb').innerHTML=`<div class="fb ${ok?'ok':'bad'}${R?' tdres':''}"><h3>${R?`${R.right} of ${R.n} characters right`:ok?(hint?'Correct, with a hint.':'Correct!'):give?'The answer is:':'Not quite. One correct translation is:'}</h3>${R?R.html:''}${rubyHtml(s)}<button class="play" data-ss="${s.id}" style="align-self:center">${PLAY}Play sentence</button>${noteHtml(s)}${yours}
        ${D?'':btns}</div>`;
      // Draw: the result takes the place of the pad, and its buttons the place of Check
      if(D){M().querySelector('.card').classList.add('tdone');$('tbar').innerHTML=btns;$('tmore').open=false;$('fb').scrollIntoView({block:'start',behavior:MOTION?'smooth':'auto'})}
      else $('fb').scrollIntoView({block:'nearest',behavior:'smooth'});
      if(R)drawResultOn(D);
      // the characters drawn wrong come back in the review (as Writing does), once you go on; not if your sentence was right after all
      const review=()=>{if(D)D.miss.forEach(x=>grade(x,false))};
      if($('tovr'))$('tovr').onclick=()=>{score+=1-got;qi++;draw()};
      if($('tagain'))$('tagain').onclick=()=>{review();score-=got;draw(true)};
      $('nx').onclick=()=>{review();qi++;draw()};keyHandler=e=>{if(e.key==='Enter'&&document.activeElement!==inp){e.preventDefault();$('nx').click()}}};
    $('tchk').onclick=()=>check(false);$('tidk').onclick=()=>check(true);
    inp.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check(false)}};
  }
  function finish(){open(bar(100,qs.length+' / '+qs.length)+`<div class="card"><p class="eyebrow">Translation done</p><span class="score">${+score.toFixed(1)} / ${qs.length}</span><p>${score===qs.length?'Every sentence right without hints.':'A hint counts as half a point. Try again to beat your score.'}</p><div class="btns">${doneBack(o)}<button class="btn" id="ag">Again</button></div></div>`);doneBackOn(o);$('ag').onclick=()=>translate(list,o)}
  draw();
}
