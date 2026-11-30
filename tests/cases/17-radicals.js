// Radicals: the grid of the course's radicals, search, order and "Only lessons I've had", the sheet of one radical
// with its characters (drawn with the radical in the accent colour), and the way from a character's details back to it
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));
const tiles=a=>a.page.$$eval('#rgrid .rtile',b=>b.map(x=>x.dataset.radgo));

module.exports=[
['Chinese 1: the back of a card and the writing screen show the radical of each character',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.evaluate(()=>{const x=BYKEY.get([...BYKEY.keys()].find(k=>hz(BYKEY.get(k))==='汉')||'');cards([x],[]);});
    await p.click('#card');await p.waitForSelector('.cradrow .crad');
    assert.match(await a.text('.cradrow'),/汉.*氵/);
    await p.evaluate(()=>{const x=BYKEY.get([...BYKEY.keys()].find(k=>hz(BYKEY.get(k))==='汉')||'');write([x]);});
    await p.waitForSelector('.wrad .crad');assert.match(await a.text('.wrad'),/汉.*氵/);
    noErrors(a)}finally{await a.close()}
}],
['Chinese 1, Czech: the Home tile opens the grid; search, order and the lesson filter work',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.click('#home [data-mode="radicals"]');await p.waitForSelector('#rgrid .rtile');
    const txt=await a.text('#mode');assert.match(txt,/Radikály/);assert.match(txt,/Jen lekce, které už mám/);assert.match(txt,/\d+ radikál(y|ů)? · \d+ znak/);
    const all=await tiles(a);assert.ok(all.length>=60,'only '+all.length+' radicals');
    // most characters first: 口 (30) and 人 (9) are near the top
    assert.ok(all.slice(0,4).includes('30')&&all.slice(0,6).includes('9'),'order by count: '+all.slice(0,8));
    assert.match(await a.text('#rgrid [data-radgo="85"]'),/水.*氵.*shuǐ.*water.*\d+ znak/);
    await p.click('[data-rsort="s"]');assert.equal((await tiles(a))[0],'1','by strokes, 一 comes first');
    for(const [q,n] of [['shui','85'],['water','85'],['氵','85'],['汉','85'],['语','149'],['speech','149'],['mouth','30']]){
      await p.fill('#rq',q);await p.waitForTimeout(250);const ts=await tiles(a);assert.ok(ts.includes(n),q+' does not find radical '+n+': '+ts)}
    await p.fill('#rq','qqq');await p.waitForTimeout(250);assert.equal((await tiles(a)).length,0);assert.match(await a.text('#rcount'),/Takový radikál tu není/);
    await p.click('#rqx');await p.waitForTimeout(50);
    await p.click('[data-rhad="1"]');const had=await tiles(a);assert.ok(had.length>0&&had.length<all.length,'the filter keeps '+had.length+' of '+all.length);
    assert.deepEqual(await p.evaluate(()=>store.get('ic-rad')),{sort:'s',had:true},'the choices are remembered');
    noErrors(a)}finally{await a.close()}
}],
['the sheet of 水: its forms, note and characters by lesson, drawn with the radical in the accent colour; a character opens its details and links back',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.evaluate(()=>radicals());await p.waitForSelector('#rgrid .rtile');
    await p.click('#rgrid [data-radgo="85"]');await p.waitForSelector('.rsheet');
    const s=await a.text('.rsheet');
    for(const re of [/水/,/氵/,/shuǐ/,/water/,/Radikál č\. 85 · 4 tahy/,/Water and liquids/,/v tomto kurzu/,/Lekce \d/])assert.match(s,re);
    assert.ok(await p.isVisible('.rsheet .cell [data-rc="汉"]'),'汉 is not among the characters with 水');
    await p.waitForSelector('.rsheet [data-rc="汉"] svg .rs');
    assert.equal(await p.$$eval('.rsheet [data-rc="汉"] svg .rs',e=>e.length),3,'the three strokes of 氵 are coloured');
    const fill=await p.$eval('.rsheet [data-rc="汉"] svg .rs',e=>getComputedStyle(e).fill),acc=await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
    assert.equal(fill,{'#d72323':'rgb(215, 35, 35)','#dd2c2c':'rgb(221, 44, 44)'}[acc]);
    await p.click('.rsheet .cell:has([data-rc="汉"])');await p.waitForSelector('.wsheet');
    assert.ok(await p.isVisible('.wsheet .big svg .rs'),'the details do not draw 汉 with its radical');
    const d=await a.text('.wsheet');assert.match(d,/Skládá se z/);assert.match(d,/Radikál: 水\/氵 water › (další|dalších) \d+ znak/);
    await p.click('.wsheet [data-radgo="85"]');await p.waitForSelector('.rsheet');
    assert.equal(await p.$$eval('.wsheet',e=>e.length),0,'the details sheet is still open');
    await p.keyboard.press('Escape');assert.equal(await p.$$eval('.rsheet',e=>e.length),0,'Escape does not close the sheet');
    noErrors(a)}finally{await a.close()}
}],
...[['hsk1','en'],['hsk2','cs'],['hsk3','en']].map(([pack,lang])=>[`${pack}: every character of the course is under a radical, a radical's sheet opens${pack==='hsk1'?', and the details of 都 link to 邑/阝':''}`,async t=>{
  const a=await open(t,{pack,lang});
  try{const p=a.page;
    await p.evaluate(()=>radicals());await p.waitForSelector('#rgrid .rtile');
    const r=await p.evaluate(()=>{const g=radGroups(),n=[...g.values()].reduce((s,a)=>s+a.length,0);return {n,ch:new Set(CH.map(hz)).size}});
    assert.equal(r.n,r.ch,'every character of the course is under a radical');
    if(pack==='hsk1'){await p.evaluate(()=>{const x=CH.find(y=>y.s==='都');infoSheet([x],0)});await p.waitForSelector('.wsheet .radlink button');
      assert.match(await a.text('.wsheet .radlink'),/Radical: 邑\/阝 city/);await p.keyboard.press('Escape')}
    const first=(await tiles(a))[0];await p.click(`#rgrid [data-radgo="${first}"]`);await p.waitForSelector('.rsheet .cell');
    noErrors(a)}finally{await a.close()}
}]),
['dark mode and a 375 px phone: the grid has three columns and nothing sticks out',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs',width:375,state:{theme:'dark'}});
  try{const p=a.page;
    await p.evaluate(()=>radicals());await p.waitForSelector('#rgrid .rtile');
    const cols=await p.$eval('#rgrid',g=>getComputedStyle(g).gridTemplateColumns.split(' ').length);assert.equal(cols,3);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'the page scrolls sideways');
    noErrors(a)}finally{await a.close()}
}],
];
