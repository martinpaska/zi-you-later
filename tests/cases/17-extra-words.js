// extra words ("navíc"): visible in their lesson and practised by choice, never counted in tests, progress, seals or Today's review
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));
const XS=['骑摩托车','骑自行车'];

module.exports=[
['Chinese 1: the extra words of Lesson 10 are not in its tests, its path steps or the progress totals',async t=>{
  const a=await open(t,{pack:'cin1',lang:'en'});
  try{const r=await a.page.evaluate(XS=>{
      const wx=WX.map(x=>x.s).sort(),inWD=WD.filter(x=>XS.includes(x.s)).length,inAll=ALLITEMS.filter(x=>XS.includes(x.s)).length;
      const req=DATA.wd.filter(w=>w[5]!=='s').length;
      state.sel=new Set(['10']);state.set='w';state.filter='all';
      let inTest=0;for(let i=0;i<30;i++)inTest+=makeExam('full').filter(q=>q.x&&XS.includes(q.x.s)).length;
      const inBase=basePool('w').filter(x=>XS.includes(x.s)).length,inLesson=lessonItems('10').filter(x=>XS.includes(x.s)).length,inUnits=lessonUnits('10').length;
      const inNew=newAvail().filter(x=>XS.includes(x.s)).length,inPool=pool().filter(x=>XS.includes(x.s)).length;
      LESSON_CTX={l:'10',step:'learn',keep:null};const inStep=pool().filter(x=>XS.includes(x.s)).length;LESSON_CTX=null;
      return {wx,inWD,inAll,req,wd:WD.length,inTest,inBase,inLesson,inUnits,inNew,inPool,inStep,known:summary().known}},XS);
    assert.deepEqual(r.wx,XS.slice().sort(),'WX: '+r.wx);
    assert.equal(r.inWD+r.inAll,0,'an extra word is among the required items');
    assert.equal(r.inTest,0,'an extra word is in the Lesson 10 test');
    assert.equal(r.inBase+r.inLesson+r.inNew+r.inStep,0,'an extra word is in a lesson step, the Final test or Today\'s new cards');
    assert.equal(r.inPool,2,'voluntary practice of Lesson 10 lacks the extra words');
    // the course sheet ("0 of N known") counts only the required items
    await a.page.click('#packbtn');await a.page.waitForSelector('.pkcard');
    const n=await a.page.evaluate(()=>ALLITEMS.length);
    assert.match(await a.text('.pkcard[data-pack="cin1"]'),new RegExp(`${r.req} words.*0 of ${n} known`));
    await a.page.keyboard.press('Escape');
    // the lesson sheet on Your path: as many words as the required ones of Lesson 10
    const w10=await a.page.evaluate(()=>WD.filter(x=>x.l==='10').length);
    await a.page.evaluate(()=>lessonSheet('10'));await a.page.waitForSelector('#lst');
    assert.match(await a.text('.lsh'),new RegExp(`${w10} words`));
    noErrors(a)}finally{await a.close()}
}],
['Chinese 1: an extra word comes to Today\'s review only when starred; known extra words add nothing to the leaderboard',async t=>{
  const due=Object.fromEntries([['骑摩托车','qí mótuōchē'],['骑自行车','qí zìxíngchē']].map(([s,p])=>['w:'+s+'|'+p,{e:2.5,i:10,n:3,lp:0,d:Date.now()-1000}]));
  const a=await open(t,{pack:'cin1',lang:'en',srs:due});
  try{const r=await a.page.evaluate(XS=>{const n0=dueAll().filter(x=>XS.includes(x.s)).length,k0=summary().known+summary().learning;
      toggleStar(WX.find(x=>x.s==='骑自行车'));return {n0,n1:dueAll().filter(x=>XS.includes(x.s)).map(x=>x.s),k0}},XS);
    assert.equal(r.n0,0,'an extra word that is not starred is due');assert.deepEqual(r.n1,['骑自行车']);assert.equal(r.k0,0,'the leaderboard counts an extra word');
    noErrors(a)}finally{await a.close()}
}],
['Chinese 1: the Vocabulary list shows the extra words in Lesson 10 with a "navíc" badge; a flashcard shows it too',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{await a.page.evaluate(()=>{store.set('ic-vlesson','10');goHome();vocab()});await a.page.waitForSelector('#vl');
    const rows=await a.page.$$eval('#vbody .vrow',e=>e.map(r=>({z:r.querySelector('.vz').textContent,x:(r.querySelector('.xtra')||{}).textContent||''})));
    for(const s of XS)assert.deepEqual(rows.find(r=>r.z===s),{z:s,x:'navíc'},s+' in Lesson 10');
    assert.equal(rows.filter(r=>r.x).length,2,'only the extra words have the badge');
    assert.match(await a.text('#vbody .vtitle'),/\d+ slov · 2 navíc$/);
    // starred, it is in the ★ list
    await a.page.click('#vbody .vrow:has(.xtra) .vstar');assert.equal(await a.page.textContent('#vnf'),'1');
    await a.page.evaluate(()=>{store.set('ic-vlesson','star');goHome();vocab()});assert.equal(await a.page.$$eval('#vbody .vrow .xtra',e=>e.length),1);
    // a flashcard of an extra word has the badge, a required word has none
    await a.page.evaluate(()=>{goHome();cards([WX[0]])});await a.page.waitForSelector('#card');assert.equal(await a.text('.cardwrap .cxtra'),'navíc');
    await a.page.evaluate(()=>{goHome();cards([WD.find(x=>x.l==='10')])});await a.page.waitForSelector('#card');assert.equal(await a.page.$('.cardwrap .cxtra'),null);
    noErrors(a)}finally{await a.close()}
}]];
