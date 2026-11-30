// "Can't listen now": the link on exercises that need sound, the 15-minute pause, Turn on, the Settings switch, and the tests that keep their listening
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));
const MIN=60*1000;
/* a unit of HSK 1 lesson 1 with a fixed list of exercises (unitPlan is replaced for the test); kinds:
   'mean' 'char' 'audio' 'pinyin' on the words A, B, C of the lesson; 'build' and 'hear' (build from listening) on a short sentence */
const playPlan=(a,plan)=>a.page.evaluate(plan=>{const u=lessonUnits('1')[0],it=u.items,s=sentsWith('1',it)[0]||ST.find(x=>x.l==='1');
  window.__W=it;window.__S=s;unitPlan=()=>plan.map(([t,i])=>t==='build'||t==='hear'?{t:'build',s,listen:t==='hear'}:{t,x:it[i]});unitPlay('1',u,1)},plan);
// what is on screen now: the kind of exercise, whether it needs sound, whether the link is there
const now=a=>a.page.evaluate(()=>{const c=document.querySelector('.ucard');if(!c)return null;
  return {eyebrow:c.querySelector('.eyebrow').textContent,sound:!!c.querySelector('[data-say]')||!!c.querySelector('#sp.huge'),link:!!c.querySelector('#nolisten'),
    chip:!!document.querySelector('.bar .lchip'),prompt:(c.querySelector('.meaning,.han')||{}).textContent||''}});
// answers the exercise on screen (right when it can tell the answer) and goes on
async function answer(a,right=true){
  const p=a.page;
  if(await p.$('.ucard .opts')){const i=await p.evaluate(right=>{const it=window.__W,c=document.querySelector('.ucard'),opts=[...c.querySelectorAll('.opt')];
      if(!right)return 0;const m=c.querySelector('.meaning'),z=c.querySelector('.han');
      const x=m?it.find(w=>w.en===m.textContent):z&&!c.querySelector('[data-say]')?it.find(w=>hz(w)===z.textContent):null;
      if(!x)return 0;const k=opts.findIndex(o=>o.textContent.includes(m?hz(x):short(x.en)));return Math.max(0,k)},right);
    await p.click(`.ucard .opt[data-i="${i}"]`)}
  else if(await p.$('#uidk'))await p.click('#uidk');
  else if(await p.$('#bk')){for(let k=0;k<20;k++){const b=await p.$('#bk .chunk:not(.used)');if(!b)break;await b.click()}
    await p.click('#chk');if(await p.$('#chk:not([disabled])')&&!(await p.$('#ucont')))await p.click('#chk')}
  await p.click('#ucont')}

module.exports=[
['the Can\'t listen now link is only on exercises that need sound, and never twice',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await playPlan(a,[['mean',0],['audio',1],['pinyin',0],['hear'],['char',2],['build']]);const seen=[];
    for(let i=0;i<12;i++){const n=await now(a);if(!n)break;seen.push(n);assert.equal(n.link,n.sound,`${n.eyebrow}: the link is ${n.link?'there':'missing'}`);
      if(n.link)assert.equal(await a.text('#nolisten'),'Teď nemůžu poslouchat');await answer(a,false)}
    assert.ok(seen.filter(n=>n.sound).length>=2&&seen.filter(n=>!n.sound).length>=4,'not every kind came: '+seen.map(n=>n.eyebrow).join(', '));
    // once answered, the link is gone
    await playPlan(a,[['audio',1]]);await a.page.click('.ucard .opt[data-i="0"]');assert.equal(await a.page.$('#nolisten'),null,'the link stays after the answer');
    noErrors(a)}finally{await a.close()}
}],
['tapping it skips the exercise without a mistake: the same word comes back to read, and the unit keeps its length',async t=>{
  const a=await open(t,{pack:'hsk1',reducedMotion:true});
  try{await playPlan(a,[['audio',1],['mean',0]]);assert.ok((await now(a)).sound);
    await a.page.click('#nolisten');
    const n=await now(a),B=await a.page.evaluate(()=>[hz(window.__W[1]),window.__W[1].en]);
    assert.ok(!n.sound&&!n.link,'still an exercise with sound');assert.match(n.eyebrow,/Vyber (čínsky|význam)/);assert.ok(B.includes(n.prompt),`not the same word: ${n.prompt} / ${B}`);
    assert.equal(await a.page.$('#fb .fb'),null,'the skip shows feedback as if answered');
    assert.match(await a.text('#lsnt'),/Poslechová cvičení vypnutá na 15\s?min.*Zapnout/);assert.ok(n.chip,'no crossed-out speaker in the top bar');
    const until=await a.page.evaluate(()=>JSON.parse(localStorage.getItem('ic-listenoff')));assert.ok(Math.abs(until-Date.now()-15*MIN)<5000,'not 15 minutes: '+until);
    assert.equal(await a.page.evaluate(()=>JSON.stringify(state).includes('listen')),false,'the pause is in the synced state');
    await answer(a);await answer(a);
    await a.page.waitForSelector('.udone');assert.match(await a.text('.udone .score'),/^100 ?%/);assert.equal(await a.page.$('#umist'),null,'the skipped exercise counts as a mistake');
    noErrors(a)}finally{await a.close()}
}],
['for 15 minutes no exercise needs sound (mocked time), then they are back',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await a.page.clock.install({time:new Date('2026-11-30T10:00:00')});
    await playPlan(a,[['audio',1],['audio',2],['hear']]);await a.page.click('#nolisten');
    for(let i=0;i<2;i++){const n=await now(a);assert.ok(!n.sound&&!n.link,`exercise ${i+2} needs sound while listening is off: ${n.eyebrow}`);await answer(a)}
    // Learn: the first step is never Listen and choose (Math.random is fixed on the one that would pick it)
    const learnSound=()=>a.page.evaluate(()=>{state.lintro=false;const r=Math.random;Math.random=()=>0.9;try{learn()}finally{Math.random=r}return !!document.querySelector('.card [data-say]')});
    assert.equal(await learnSound(),false,'Learn asks Listen and choose');assert.ok(await a.page.$('.bar .lchip'),'no chip in Learn');
    await a.page.clock.fastForward(14*MIN);
    await playPlan(a,[['audio',1]]);assert.ok(!(await now(a)).sound,'listening is back after 14 minutes');
    await a.page.clock.fastForward(2*MIN);
    await playPlan(a,[['audio',1],['hear']]);let n=await now(a);assert.ok(n.sound&&n.link&&!n.chip,'listening is not back after 16 minutes');
    await answer(a);n=await now(a);assert.ok(n.sound,'build from listening is not back');
    assert.equal(await learnSound(),true,'Learn has no listening after the pause');
    noErrors(a)}finally{await a.close()}
}],
['Turn on (in the toast or the top bar) brings the listening exercises back at once',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await playPlan(a,[['audio',1],['audio',2],['audio',0]]);await a.page.click('#nolisten');
    await a.page.click('#lsnton');assert.equal(await a.page.$('#lsnt'),null,'the toast stays');assert.equal(await a.page.$('.bar .lchip'),null,'the chip stays');
    await answer(a);assert.ok((await now(a)).sound,'the next exercise has no sound after Turn on');
    await a.page.click('#nolisten');assert.ok(await a.page.$('.bar .lchip'));await a.page.click('.bar .lchip');
    assert.equal(await a.page.evaluate(()=>listenOn()),true);assert.equal(await a.page.$('.bar .lchip'),null);
    await answer(a);assert.ok((await now(a)).sound,'the next exercise has no sound after the chip');
    noErrors(a)}finally{await a.close()}
}],
['Settings › Sound: Listening exercises off keeps them out of lessons and practice, per device; On brings them back',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await a.page.evaluate(()=>settings());assert.match(await a.text('.section:has([data-lsn])'),/Zvuk.*Poslechová cvičení.*Zapnuto.*Vypnuto/);
    await a.page.click('[data-lsn="0"]');assert.equal(await a.page.getAttribute('[data-lsn="0"]','aria-pressed'),'true');
    assert.equal(await a.page.evaluate(()=>localStorage.getItem('ic-listen')),'false');assert.equal(await a.page.evaluate(()=>JSON.stringify(state).includes('listen')),false,'the switch is in the synced state');
    await a.page.reload();await a.page.waitForFunction(()=>typeof renderHome==='function');
    await playPlan(a,[['audio',1],['hear']]);for(let i=0;i<2;i++){const n=await now(a);assert.ok(!n.sound&&!n.link&&!n.chip,'an exercise with sound while switched off');await answer(a)}
    // a trainer that is only listening says so and offers to switch it on
    await a.page.evaluate(()=>tones());assert.match(await a.text('.nlcard'),/Poslech je vypnutý.*Nastavení › Zvuk.*Zapnout poslech/);
    await a.page.evaluate(()=>settings());await a.page.click('[data-lsn="1"]');assert.equal(await a.page.evaluate(()=>listenOn()),true);
    await playPlan(a,[['audio',1]]);assert.ok((await now(a)).sound,'no sound after switching it on');
    noErrors(a)}finally{await a.close()}
}],
['modes that are only listening end the round politely, with a way back and Turn on',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await a.page.evaluate(()=>tones('one'));await a.page.waitForSelector('#tp');await a.page.click('#nolisten');
    assert.match(await a.text('.nlcard'),/Teď bez poslechu.*kolo tady končí.*Nic se nepočítá jako chyba.*Domů.*Zapnout poslech/);
    await a.page.click('#nlon');await a.page.waitForSelector('#tp');assert.ok(await a.page.$('#nolisten'));
    await a.page.evaluate(()=>build(ST.filter(s=>s.l==='1'),true));await a.page.click('#nolisten');
    assert.match(await a.text('.nlcard'),/Radši skládat věty/);await a.page.click('#nlbs');assert.ok(await a.page.$('.meaning'),'Build sentences did not start');assert.equal(await a.page.$('#nolisten'),null);
    noErrors(a)}finally{await a.close()}
}],
['the Final test and the HSK 1 practice test keep their listening: no Can\'t listen now',async t=>{
  const a=await open(t,{pack:'hsk1'});
  try{await a.page.evaluate(()=>{const r=Math.random;Math.random=()=>0.999999;startStep('1','final');Math.random=r});let heard=0;
    for(let i=0;i<40;i++){if(!await a.page.$('#qo'))break;if(await a.page.$('#ftp'))heard++;assert.equal(await a.page.$('#nolisten'),null,'the Final test has the link');
      await a.page.click('#qo .opt[data-i="0"]');await a.page.click('#qn')}
    assert.ok(heard>0,'no listening question in the Final test');
    // even while listening is paused, the Final test asks its listening questions
    await a.page.evaluate(()=>localStorage.setItem('ic-listenoff',JSON.stringify(Date.now()+9e5)));
    await a.page.evaluate(()=>{const r=Math.random;Math.random=()=>0.999999;startStep('1','final');Math.random=r});heard=0;
    for(let i=0;i<40;i++){if(!await a.page.$('#qo'))break;if(await a.page.$('#ftp'))heard++;await a.page.click('#qo .opt[data-i="0"]');await a.page.click('#qn')}
    assert.ok(heard>0,'the Final test lost its listening while paused');
    await a.page.evaluate(()=>hskTest());await a.page.click('[data-ht="0"]');await a.page.waitForTimeout(300);
    assert.match(await a.text('#mode'),/Poslech/);assert.equal(await a.page.$('#nolisten'),null,'the HSK practice test has the link');
    noErrors(a)}finally{await a.close()}
}],
];
