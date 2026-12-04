// Extra words (Chinese 1, "How About You?"): optional, counted nowhere, practised from their own screen, folded away in the Vocabulary list
const assert=require('node:assert/strict');
const {open}=require('../lib/app');

module.exports=[
['cin1: the 80 extra words are not lesson words, and practising one changes no count, streak or leaderboard figure',async t=>{
  const a=await open(t,{pack:'cin1'});
  try{const r=await a.page.evaluate(()=>{
      const out={supp:SUPP.length,inWD:WD.filter(x=>x.supp).length,inAll:ALLITEMS.filter(x=>x.supp).length,byKey:SUPP.every(x=>BYKEY.get(x.k)===x)};
      state.sel=new Set(LESSONS);out.inPool=['c','w'].flatMap(s=>basePool(s)).filter(x=>x.supp).length;
      const sum=()=>{const s=summary();delete s.updated;return JSON.stringify(s)},x=SUPP.find(x=>x.s==='果汁'),before=sum();rate(x,'good');rate(x,'easy');
      out.same=sum()===before;out.rec=!!(srs[x.k]&&srs[x.k].n===2);
      // due but not starred: not in Today's review; starred: it is
      srs[x.k].d=Date.now()-1;out.dueOff=dueAll().includes(x);toggleStar(x);out.dueOn=dueAll().includes(x);
      return out});
    assert.deepEqual(r,{supp:80,inWD:0,inAll:0,byKey:true,inPool:0,same:true,rec:true,dueOff:false,dueOn:true});
    assert.deepEqual(a.errors,[])}finally{await a.close()}
}],
['cin1 (Czech): Home › Slovíčka navíc z lekcí, themes, flashcards with the chosen words only, back Home ends it',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.evaluate(()=>{store.set('ic-xthemes',null);goHome()});
    assert.match(await a.text('#home .xentry'),/Slovíčka navíc z lekcí/);
    await p.click('#home .xentry');await p.waitForSelector('#xth .lesson');
    const th=await p.$$eval('#xth .lesson b',e=>e.map(x=>x.textContent));
    assert.deepEqual(th,['Země a města','Povolání','Svátky','Koníčky','Nápoje','Jazyky','Psací potřeby','Obory','Oblečení a barvy','Doprava']);
    assert.equal(await p.$$eval('#xlist .vrow',e=>e.length),80);
    await p.click('#xnone');await p.click('#xth [data-xl="5"]');
    assert.equal(await p.$$eval('#xlist .vrow',e=>e.length),6);
    await p.click('[data-xm="cards"]');await p.waitForSelector('#card');
    const deck=await p.evaluate(()=>pool().map(x=>x.s).sort());
    assert.deepEqual(deck,['可口可乐','果汁','汽水(儿)','百事可乐','矿泉水','雪碧']);
    await p.evaluate(()=>goHome());assert.equal(await p.evaluate(()=>XPOOL),null);
    for(const m of ['write','match']){await p.evaluate(()=>MODES.extra());await p.click(`[data-xm="${m}"]`);await p.waitForTimeout(300);await p.evaluate(()=>goHome())}
    assert.deepEqual(a.errors,[])}finally{await a.close()}
}],
['cin1 (Czech): each lesson of the Vocabulary list has its extra words folded away with the badge',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.evaluate(()=>{store.set('ic-vlesson','9');goHome();vocab()});
    assert.match(await a.text('#vxt summary'),/Slovíčka navíc z lekcí \(14\)\s*navíc\s*Oblečení a barvy/);
    assert.equal(await p.$eval('#vxt',e=>e.open),false);
    await p.click('#vxt summary');await p.click('#vxt .vrow');await p.waitForSelector('.wsheet .infop');
    assert.match(await a.text('.wsheet .tag'),/Slovíčko navíc · Lekce 9/);
    await p.keyboard.press('Escape');
    await p.fill('#vq','juice');await p.waitForTimeout(350);
    assert.ok((await p.$$eval('#vbody .vrow .vz',e=>e.map(x=>x.textContent))).includes('果汁'),'search finds 果汁');
    assert.deepEqual(a.errors,[])}finally{await a.close()}
}],
['hsk1: no Extra words entry on Home',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{assert.equal(await a.page.evaluate(()=>{goHome();return document.querySelector('#home .xentry').hidden}),true);assert.equal(await a.page.evaluate(()=>SUPP.length),0);assert.deepEqual(a.errors,[])}finally{await a.close()}
}]];
