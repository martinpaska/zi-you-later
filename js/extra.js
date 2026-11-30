/* ---------- Extra words (Chinese 1): the textbook's supplementary "How About You?" words, by theme ----------
   Optional: they are not in WD, so they never count in a lesson, a test, a seal, progress or the leaderboard (see items.js).
   Pick themes, then practise them with Flashcards, Writing or Match: XPOOL (state.js) serves them to those modes until you go
   Home. A starred extra word comes back in Today's review once you have practised it. */
const XTHEMES=()=>LESSONS.filter(l=>SUPP.some(x=>x.l===l));
const xbadge='<small class="xbadge">extra</small>';
function extraWords(){
  const ths=XTHEMES();let sel=new Set((store.get('ic-xthemes',null)||ths).filter(l=>ths.includes(l))),fil=store.get('ic-xfilter','all');
  const chosen=()=>vUniq(SUPP.filter(x=>sel.has(x.l)&&(fil!=='star'||starred(x))));
  open(bar(0,'','‹ Home')+`<div class="shead"><span class="ic han" lang="zh-Hans">加</span><div><h2>Extra words ${xbadge}</h2><p class="muted">The supplementary “How About You?” words of Integrated Chinese 1/1, by theme. Optional: they never count in your lessons, tests, seals or the leaderboard.</p></div></div>
    <section class="step"><h3><span class="sn">1</span>Which themes?<span class="sp"></span><button class="link" id="xall">Select all</button><button class="link" id="xnone">Clear</button></h3><div class="lessons xthemes" id="xth"></div>
      <span class="hint" style="display:block;margin:10px 0 4px">Which ones</span><div class="seg" role="group" aria-label="Filter">${[['all','All'],['star','★ Starred']].map(([k,n])=>`<button data-xf="${k}" aria-pressed="${fil===k}">${n}</button>`).join('')}</div></section>
    <section class="step"><h3><span class="sn">2</span>How do you want to practise?</h3><div class="choices" id="xgo">${[['cards','Flashcards','Flip, listen, sort into Know and Still learning.'],['write','Writing','Stroke order, tracing and writing from memory.'],['match','Match','Pair Chinese with meanings against the clock.']].map(([m,n,d])=>`<button class="choice" data-xm="${m}"><b>${n}</b><span>${d}</span></button>`).join('')}</div><p class="hint" id="xwhy"></p></section>
    <div id="xlist"></div>`);
  function draw(){
    $('xth').innerHTML=ths.map(l=>{const a=vUniq(SUPP.filter(x=>x.l===l));
      return `<button class="lesson" data-xl="${l}" aria-pressed="${sel.has(l)}"><b>${SUPP_THEME[l]}</b><span class="peek han" lang="zh-Hans">${esc(a.slice(0,2).map(hz).join(' '))}</span><small>${LNAME(l)} · ${a.length} ${a.length===1?'word':'words'}</small></button>`}).join('');
    const p=chosen(),why=!sel.size?'Select at least one theme.':!p.length?(fil==='star'?'No starred items here yet. Choose All.':'Select at least one theme.'):'';
    $('xwhy').textContent=why?T_(why):'';
    $('xgo').querySelectorAll('[data-xm]').forEach(b=>{b.disabled=!p.length||(b.dataset.xm==='match'&&p.length<3)});
    let j=0;const list=[];
    $('xlist').innerHTML=ths.filter(l=>sel.has(l)).map(l=>{const a=p.filter(x=>x.l===l).sort(vAlpha);if(!a.length)return '';
      return `<h3 class="xgh">${SUPP_THEME[l]} <small class="vl">· ${LNAME(l)}</small></h3><ol class="vlist">${a.map(x=>{list.push(x);const i=j++;
        return `<li class="vrow m${mastery(x)}" data-i="${i}"><span class="vz han">${hzHtml(x)}</span><span class="vp">${pyHtml(x.p)} <small>${esc(x.pos)}</small></span><span class="ve">${esc(x.en)}</span><button class="vstar" data-xs="${i}" aria-pressed="${starred(x)}" aria-label="Star">★</button><button class="mini" data-say="${i}" aria-label="Play">${PLAY}</button></li>`}).join('')}</ol>`}).join('');
    $('xlist').onclick=e=>{const say=e.target.closest('[data-say]');if(say){speak(list[+say.dataset.say]);return}
      const st=e.target.closest('[data-xs]');if(st){st.setAttribute('aria-pressed',toggleStar(list[+st.dataset.xs]));if(fil==='star')draw();return}
      const r=e.target.closest('.vrow');if(r)infoSheet(list,+r.dataset.i)};
  }
  const keep=()=>{store.set('ic-xthemes',[...sel]);store.set('ic-xfilter',fil)};
  $('xth').onclick=e=>{const b=e.target.closest('[data-xl]');if(!b)return;const l=b.dataset.xl;sel.has(l)?sel.delete(l):sel.add(l);keep();draw()};
  $('xall').onclick=()=>{sel=new Set(ths);keep();draw()};$('xnone').onclick=()=>{sel=new Set();keep();draw()};
  M().querySelectorAll('[data-xf]').forEach(b=>b.onclick=()=>{fil=b.dataset.xf;keep();M().querySelectorAll('[data-xf]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw()});
  $('xgo').onclick=e=>{const b=e.target.closest('[data-xm]');if(!b||b.disabled)return;const p=chosen();if(!p.length)return;
    XPOOL=p;const m=b.dataset.xm;if(m==='cards')cards();else if(m==='write')write();else match()};
  draw();
}
