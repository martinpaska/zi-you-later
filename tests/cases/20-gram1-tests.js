// Chinese Grammar I – tests: a tile in the Courses group of Chinese 1 (not in HSK), 9 units with the midterm marked,
// practice of one unit, all of it or one group, with the sentence exercises; a sentence's note under the answer
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));
const tiles=p=>p.$$eval('#home [data-mode]',bs=>bs.filter(b=>!b.hidden&&b.offsetParent).map(b=>b.dataset.mode));
// put the pieces of the sentence on screen in the right order, then check
async function answer(p){
  const want=await p.evaluate(()=>{const m=document.querySelector('#mode .meaning').textContent,s=g1tData().flatMap(u=>[...u.t,...u.nw]).find(x=>x.en===m);return sentHz(s).filter(c=>!isPunct(c))});
  for(const w of want)await p.evaluate(w=>[...document.querySelectorAll('#bk .chunk:not(.used)')].find(b=>b.textContent===w).click(),w);
  await p.click('#chk');await p.waitForSelector('#fb .fb');return want}

module.exports=[
['Chinese 1 (Czech): the tile sits next to Chinese Grammar I; it is hidden in HSK',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const ts=await tiles(a.page);assert.ok(ts.includes('gtests'),'no tile: '+ts);assert.equal(ts[ts.indexOf('gram1')+1],'gtests');
    assert.match(await a.text('#home [data-mode="gtests"]'),/Gramatika čínštiny 1 – testy/);noErrors(a)}finally{await a.close()}
  const h=await open(t,{pack:'hsk1',lang:'cs'});
  try{assert.ok(!(await tiles(h.page)).includes('gtests'))}finally{await h.close()}
}],
['the units: Test 1–4, Midterm (with a badge), Test 6–9; 117 test sentences and 111 new ones; the groups and their counts',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;await p.evaluate(()=>store.set('ic-g1t',null));
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    assert.match(await a.text('#mode h2'),/Gramatika čínštiny 1 – testy/);
    assert.deepEqual(await p.$$eval('.g1tpick button',b=>b.map(x=>x.textContent)),['T1','T2','T3','T4','Midterm','T6','T7','T8','T9']);
    assert.deepEqual(await p.$$eval('.g1tpick button.g1tmid',b=>b.map(x=>x.dataset.g1t)),['mid']);
    assert.match(await a.text('.g1thead'),/^Test 1 · 24\. 9\.$/);assert.equal(await p.$('.g1tbadge'),null,'a badge on a weekly test');
    assert.deepEqual(await p.$$eval('[data-g1g]',b=>b.map(x=>x.textContent)),['Celý test (21)','Z testu (9)','Nové věty (12)']);
    const n=await p.evaluate(()=>{const U=g1tData();return [U.length,U.reduce((s,u)=>s+u.t.length,0),U.reduce((s,u)=>s+u.nw.length,0)]});
    assert.deepEqual(n,[9,117,111]);
    await p.click('[data-g1t="mid"]');assert.match(await a.text('.g1thead'),/Midterm · 22\. 10\.\s*Opakovací test/);
    assert.deepEqual(await p.$$eval('[data-g1g]',b=>b.map(x=>x.textContent)),['Celý test (38)','Z testu (24)','Nové věty (14)']);
    // only the new sentences: the list shows that group alone
    await p.click('[data-g1g="n"]');assert.deepEqual(await p.$$eval('[data-g1s]',d=>d.map(x=>x.dataset.g1s)),['n']);
    assert.equal(await p.$$eval('[data-g1s="n"] .ge',e=>e.length),14);
    assert.equal(await p.getAttribute('[data-g1g="n"]','aria-pressed'),'true');
    noErrors(a)}finally{await a.close()}
}],
['one exercise: Build sentences from the test sentences of one unit is answerable, and the note shows under the answer',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    await p.click('[data-g1t="t4"]');await p.click('[data-g1g="t"]');await p.click('#g1tb');await p.waitForSelector('#bk .chunk');
    assert.match(await a.text('#mode .eyebrow'),/Slož větu · Test 4 · 15\. 10\./);
    const m=await a.text('#mode .meaning'),t4=await p.evaluate(()=>g1tData()[3].t.map(s=>s.en));assert.ok(t4.includes(m),'not a Test 4 sentence: '+m);
    await answer(p);assert.ok(await p.$('#fb .fb.ok'),'the right order was not accepted');
    // a sentence with a note: the note is under the answer
    await p.evaluate(()=>build(g1tData()[3].t.filter(s=>s.note).slice(0,1),false,{back:()=>gtests('t4'),label:'‹ Test 4'}));await p.waitForSelector('#bk .chunk');
    await answer(p);assert.match(await a.text('#fb .snote'),/není ve slovní zásobě učebnice/);
    await p.click('#nx');await p.waitForSelector('#sdb');assert.equal(await a.text('#sdb'),'‹ Test 4');
    await p.click('#sdb');await p.waitForSelector('.g1tpick');assert.match(await a.text('.g1thead'),/Test 4/);
    noErrors(a)}finally{await a.close()}
}],
['Translate into Chinese and Build from listening open on a unit; English and traditional characters work too',async t=>{
  const a=await open(t,{pack:'cin1',lang:'en',state:{script:'t'}});
  try{const p=a.page;
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');assert.match(await a.text('#mode h2'),/Chinese Grammar I – tests/);
    await p.click('[data-g1t="t9"]');await p.click('#g1tt');await p.waitForSelector('#tin');
    assert.match(await a.text('#mode .eyebrow'),/Translate into Chinese · Test 9 · 19\. 11\./);
    await p.click('#tidk');await p.waitForSelector('#fb .ruby');
    await p.evaluate(()=>gtests('t2'));await p.click('#g1tl');await p.waitForSelector('#mode .card');
    noErrors(a)}finally{await a.close()}
}],
];
