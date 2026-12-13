// Chinese Grammar I – tests: a tile in the Courses group of Chinese 1 (not in HSK), 9 units with the midterm marked,
// practice of one whole unit with the sentence exercises; a sentence's note under the answer; Czech first on the cards, with
// switches that hide the Chinese and the pinyin; drawing a whole sentence in Translate into Chinese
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
['the units: Test 1–4, Midterm, Test 6–9, the end-of-term test (both review tests with a badge); 145 test sentences and 123 new ones; the two sections and their counts, no filter',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;await p.evaluate(()=>store.set('ic-g1t',null));
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    assert.match(await a.text('#mode h2'),/Gramatika čínštiny 1 – testy/);
    assert.deepEqual(await p.$$eval('.g1tpick button',b=>b.map(x=>x.textContent)),['T1','T2','T3','T4','Midterm','T6','T7','T8','T9','Závěrečný']);
    assert.deepEqual(await p.$$eval('.g1tpick button.g1tmid',b=>b.map(x=>x.dataset.g1t)),['mid','fin']);
    assert.match(await a.text('.g1thead'),/^Test 1 · 24\. 9\.$/);assert.equal(await p.$('.g1tbadge'),null,'a badge on a weekly test');
    assert.equal(await p.$('[data-g1g]'),null,'the filter Celý test / Z testu / Nové věty is still there');
    const secs=()=>p.$$eval('[data-g1s]',d=>d.map(x=>[x.dataset.g1s,x.querySelector('h3').textContent.replace(/\s+/g,' ').trim(),x.querySelectorAll('.ge').length]));
    assert.deepEqual(await secs(),[['t','Z testu 9',9],['n','Nové věty 12',12]]);assert.match(await a.text('#mode .row .hint'),/21 vět/);
    const n=await p.evaluate(()=>{const U=g1tData();return [U.length,U.reduce((s,u)=>s+u.t.length,0),U.reduce((s,u)=>s+u.nw.length,0)]});
    assert.deepEqual(n,[10,145,123]);
    await p.click('[data-g1t="mid"]');assert.match(await a.text('.g1thead'),/Midterm · 22\. 10\.\s*Opakovací test/);
    assert.deepEqual(await secs(),[['t','Z testu 24',24],['n','Nové věty 14',14]]);
    await p.click('[data-g1t="fin"]');assert.match(await a.text('.g1thead'),/Závěrečný test · 10\. 12\.\s*Opakovací test/);
    assert.deepEqual(await secs(),[['t','Z testu 26',26],['n','Nové věty 12',12]]);assert.match(await a.text('.vnav'),/‹ Test 9/);
    await p.click('[data-g1t="mid"]');
    // a card: Czech first, then the characters, the pinyin
    assert.deepEqual(await p.$eval('.g1tc>div',d=>[...d.children].filter(c=>getComputedStyle(c).display!=='none').map(c=>c.className).slice(0,3)),['g1cz','han','pyl']);
    noErrors(a)}finally{await a.close()}
}],
['one exercise: Build sentences from the test sentences of one unit is answerable, and the note shows under the answer',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    await p.click('[data-g1t="t4"]');await p.click('#g1tb');await p.waitForSelector('#bk .chunk');
    assert.match(await a.text('#mode .eyebrow'),/Slož větu · Test 4 · 15\. 10\./);
    const m=await a.text('#mode .meaning'),t4=await p.evaluate(()=>[...g1tData()[3].t,...g1tData()[3].nw].map(s=>s.en));assert.ok(t4.includes(m),'not a Test 4 sentence: '+m);
    await answer(p);assert.ok(await p.$('#fb .fb.ok'),'the right order was not accepted');
    // a sentence with a note: the note is under the answer
    await p.evaluate(()=>build(g1tData()[3].t.filter(s=>/není ve slovní zásobě/.test(s.note)).slice(0,1),false,{back:()=>gtests('t4'),label:'‹ Test 4'}));await p.waitForSelector('#bk .chunk');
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
    assert.match(await a.text('#mode .eyebrow'),/Translate into Chinese · Test 9 · 3\. 12\./);
    await p.evaluate(()=>{const m=document.getElementById('tmore');if(m)m.open=true});await p.click('#tidk');await p.waitForSelector('#fb .ruby');
    await p.evaluate(()=>gtests('t2'));await p.click('#g1tl');await p.waitForSelector('#mode .card');
    noErrors(a)}finally{await a.close()}
}],
['the Show switches: Chinese and pinyin hide on every card and stay so after a reload; the exercise buttons fit a phone',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    assert.deepEqual(await p.$$eval('.g1show>*',e=>e.map(x=>x.textContent.trim())),['Zobrazit:','Čínsky','Pinyin']);
    assert.deepEqual(await p.$$eval('[data-g1sw]',b=>b.map(x=>x.getAttribute('aria-checked'))),['true','true']);
    const shown=sel=>p.$$eval('.g1tc '+sel,e=>e.filter(x=>x.getClientRects().length).length),n=await p.$$eval('.g1tc',e=>e.length);
    assert.equal(await shown('.han'),n);assert.equal(await shown('.pyl'),n);assert.equal(await shown('.g1veil'),0);
    // the three exercise buttons stay inside the screen
    const over=await p.$$eval('.g1tbtns .btn',b=>b.filter(x=>{const r=x.getBoundingClientRect();return r.left<0||r.right>innerWidth||x.scrollWidth>x.clientWidth+1}).length);assert.equal(over,0);
    const tall=await p.$$eval('[data-g1sw], .g1tbtns .btn, .g1tc .play',b=>b.filter(x=>x.getBoundingClientRect().height<40).map(x=>x.className));assert.deepEqual(tall,[]);
    await p.click('[data-g1sw="py"]');assert.equal(await shown('.pyl'),0);assert.equal(await shown('.han'),n);
    await p.click('[data-g1sw="zh"]');assert.equal(await shown('.han'),0);assert.equal(await shown('.g1veil'),n);
    assert.match(await a.text('.g1tc .g1veil'),/Klepni pro odkrytí/);
    await p.reload();await p.waitForFunction(()=>typeof renderHome==='function'&&document.readyState==='complete');
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');
    assert.deepEqual(await p.$$eval('[data-g1sw]',b=>b.map(x=>x.getAttribute('aria-checked'))),['false','false']);
    assert.equal(await shown('.han'),0);assert.equal(await shown('.pyl'),0);
    await p.click('[data-g1sw="zh"]');await p.click('[data-g1sw="py"]');assert.equal(await shown('.han'),n);assert.equal(await shown('.pyl'),n);
    assert.deepEqual(await p.evaluate(()=>[store.get('ic-gram-zh'),store.get('ic-gram-py')]),[true,true]);
    noErrors(a)}finally{await a.close()}
}],
['tap to reveal: with Chinese off a tap shows one card\'s characters and pinyin, a second tap hides them; ▶ still plays',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.click('#home [data-mode="gtests"]');await p.waitForSelector('.g1tpick');await p.click('[data-g1sw="zh"]');
    const vis=(i,sel)=>p.$$eval('.g1tc',(e,[i,sel])=>!!e[i].querySelector(sel).getClientRects().length,[i,sel]);
    const card=p.locator('.g1tc').nth(1);
    assert.equal(await card.getAttribute('role'),'button');assert.equal(await card.getAttribute('aria-expanded'),'false');
    await card.locator('.g1cz').click();
    assert.equal(await vis(1,'.han'),true);assert.equal(await vis(1,'.pyl'),true);assert.equal(await vis(1,'.g1veil'),false);
    assert.equal(await card.getAttribute('aria-expanded'),'true');assert.equal(await vis(0,'.han'),false,'another card was revealed too');
    await card.click();assert.equal(await vis(1,'.han'),false);assert.equal(await vis(1,'.g1veil'),true);
    // the play button plays the sentence and does not reveal it
    await p.evaluate(()=>{window.__said=[];speakSent=s=>window.__said.push(s.id)});
    await p.locator('.g1tc').nth(2).locator('.play').click();
    assert.equal(await p.evaluate(()=>window.__said.length),1);assert.equal(await vis(2,'.han'),false);
    // Chinese back on: every card shows it, and a tap does nothing
    await p.click('[data-g1sw="zh"]');assert.equal(await p.locator('.g1tc').nth(1).getAttribute('role'),null);
    noErrors(a)}finally{await a.close()}
}],
['Translate · Draw: a slot per character, a guess goes into the red slot, and the result has a tile per character',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;
    await p.evaluate(()=>{store.set('ic-tmode','draw');const s=g1tData()[0].t[0];translate([s],{back:()=>gtests('t1'),label:'‹ Test 1'})});
    await p.waitForSelector('#tslots .tslot');await p.evaluate(()=>loadStrokes());
    const n=await p.evaluate(()=>{const s=g1tData()[0].t[0];return [...sentHz(s).join('')].filter(isHan).length});
    assert.equal(await p.$$eval('#tslots .tslot[data-k]',e=>e.length),n,'a slot per character');
    assert.ok(await p.$$eval('#tslots .tpun',e=>e.length)>0,'the punctuation is not shown');
    assert.equal(await p.$$eval('#tslots .tslot.now',e=>e.map(x=>x.dataset.k)).then(x=>x.length),1);
    assert.match(await a.text('.ttools'),/Tah\s*Smazat\s*Znak\s*Obrys/);
    // a long press while writing selects nothing (iOS): the screen is not selectable and the pad swallows touches
    assert.deepEqual(await p.evaluate(()=>['#tslots','#tpad','.ttools','#mode .meaning'].map(q=>getComputedStyle(document.querySelector(q)).userSelect)),['none','none','none','none']);
    assert.equal(await p.evaluate(()=>{const e=new TouchEvent('touchstart',{cancelable:true,bubbles:true});document.querySelector('#tcv').dispatchEvent(e);return e.defaultPrevented}),true);
    const line=async(x0,y0,x1,y1)=>{await p.locator('#tcv').scrollIntoViewIfNeeded();const b=await p.locator('#tcv').boundingBox();
      await p.mouse.move(b.x+b.width*x0,b.y+b.height*y0);await p.mouse.down();
      for(let i=1;i<=8;i++)await p.mouse.move(b.x+b.width*(x0+(x1-x0)*i/8),b.y+b.height*(y0+(y1-y0)*i/8));await p.mouse.up()};
    // a stroke: the suggestions, the best one first; nothing goes in by itself, a tap fills the red slot
    await line(.2,.5,.8,.5);await p.waitForSelector('#tcands [data-c]');assert.ok(await p.$('#tcands .tbest'));
    await p.waitForTimeout(1500);assert.equal(await p.$$eval('#tslots .tslot.full',e=>e.length),0,'a character went in by itself');
    const pick=await p.textContent('#tcands [data-c]');await p.click('#tcands [data-c]');
    assert.equal(await a.text('#tslots .tslot[data-k] .han'),pick);
    await line(.2,.5,.8,.5);await p.click('#tcands [data-c]');assert.equal(await p.$$eval('#tslots .tslot.full',e=>e.length),2);
    // ⌫ takes the last character out again, and that slot is the red one
    await p.click('#tdel');assert.equal(await p.$$eval('#tslots .tslot.full',e=>e.length),1);
    assert.equal(await p.$eval('#tslots .tslot.now',e=>e.dataset.k),await p.$$eval('#tslots .tslot[data-k]',e=>e[1].dataset.k));
    // 💡 Outline: the stroke count, a half point
    await p.click('#tout');assert.match(await a.text('#tscount'),/^0\/\d+ tah/);assert.match(await a.text('#ttip'),/^Další tah:/);
    await p.click('#tchk');await p.waitForSelector('.ttiles');
    assert.equal(await p.$$eval('.ttiles .ttile',e=>e.length),n,'a tile per character');
    assert.match(await a.text('#fb h3'),new RegExp(`^\\d z ${n} znaků správně$`));
    assert.ok(await p.$('.ttile canvas.tthumb'),'no handwriting on the tiles');
    assert.ok(await p.$('#fb .twrong'),'no card for the first wrong character');
    assert.ok(await p.$('#tagain'),'no Try again');assert.ok(await p.$('#tovr'),'no Mine is also right');
    await p.click('#tagain');await p.waitForSelector('#tslots .tslot');assert.equal(await p.$$eval('#tslots .tslot.full',e=>e.length),0);
    noErrors(a)}finally{await a.close()}
}],
['Translate · Draw: Show answer lists a tile per character; Characters and Pinyin answer as before',async t=>{
  const a=await open(t,{pack:'cin1',lang:'en'});
  try{const p=a.page;
    await p.evaluate(()=>{store.set('ic-tmode','draw');translate(ST.slice(0,3))});await p.waitForSelector('#tslots .tslot');
    await p.evaluate(()=>{const m=document.getElementById('tmore');if(m)m.open=true});await p.click('#tidk');await p.waitForSelector('.ttiles');
    const n=await p.$$eval('#tslots .tslot[data-k]',e=>e.length);assert.equal(await p.$$eval('.ttiles .ttile.bad',e=>e.length),n);
    assert.match(await a.text('#fb h3'),new RegExp(`^0 of ${n} characters right$`));
    await p.click('#nx');await p.click('[data-how="han"]');
    const zh=await p.evaluate(()=>{const m=document.querySelector('#mode .meaning').textContent;return ST.find(s=>s.en===m).zh.join('')});
    await p.fill('#tin',zh);await p.click('#tchk');await p.waitForSelector('#fb .fb.ok');assert.match(await a.text('#fb h3'),/^Correct!$/);
    await p.click('#nx');await p.click('[data-how="py"]');
    const py=await p.evaluate(()=>{const m=document.querySelector('#mode .meaning').textContent;return ST.find(s=>s.en===m).py.join(' ')});
    assert.ok(await p.$('#tin:not([type="hidden"])'));assert.equal(await p.$('#tslots'),null);
    await p.fill('#tin',py);await p.click('#tchk');await p.waitForSelector('#fb .fb');
    noErrors(a)}finally{await a.close()}
}],
];
