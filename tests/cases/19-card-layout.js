// Flashcards: the back of a card fits every screen. Nothing is cut off: the character's box starts inside the card, the last
// sentence can be scrolled to inside the card, and the answer buttons stay on screen (laptop window, phone, phone on its side).
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));
// 种 zhǒng: a long meaning and two short example sentences
const pick=w=>{const x=BYKEY.get([...BYKEY.keys()].find(k=>hz(BYKEY.get(k))===w)||'');cards([x],[])};

module.exports=[...[[1000,640],[390,844],[844,390]].flatMap(([w,h])=>['en','zh'].map(dir=>[`${w}×${h}, ${dir==='en'?'EN → 中':'中 → EN'}: the back of 种 is not cut off and the answer buttons stay visible`,async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs',width:w,state:{cdir:dir,cflips:9}});
  try{const p=a.page;await p.setViewportSize({width:w,height:h});
    await p.evaluate(pick,'种');await p.click('#card');await p.waitForSelector('#card.flipped .cexin .exi');
    await p.waitForSelector('#card .cbox .cstk');await p.waitForTimeout(150);
    const r=await p.evaluate(()=>{const c=document.getElementById('card').getBoundingClientRect(),b=document.querySelector('#card .cbox').getBoundingClientRect(),
      pl=document.querySelector('#card .cpyrow .py').getBoundingClientRect(),hn=document.querySelector('#card .cstk>span').getBoundingClientRect();
      return {card:[c.top,c.bottom],box:[b.top,b.bottom],py:pl.height,han:hn.height,n:document.querySelectorAll('#card .cexin .exi').length}});
    assert.ok(r.box[0]>=r.card[0]-.5,`the character's box starts above the card (box top ${r.box[0]}, card top ${r.card[0]})`);
    assert.ok(r.box[0]<r.card[1],'the character is below the card');
    assert.ok(r.han>r.py*1.6,`the character (${r.han}px) is not clearly bigger than the pinyin (${r.py}px)`);
    assert.equal(r.n,2,'two sentences on the back of 种');
    // a folded second sentence opens with "More sentences"
    if(await p.$('#card [data-more]')){assert.match(await a.text('#card [data-more]'),/Další věta \(1\)/);await p.click('#card [data-more]');assert.ok(await p.$('#card.flipped'),'opening the sentences turned the card')}
    const last=p.locator('#card .cexin .exi').last().locator('.en');
    await last.scrollIntoViewIfNeeded();
    const v=await last.evaluate(e=>{const c=document.getElementById('card').getBoundingClientRect(),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);
      return {inCard:r.top>=c.top-.5&&r.bottom<=c.bottom+.5,inView:r.top>=0&&r.bottom<=innerHeight,hit:!!hit&&(hit===e||e.contains(hit)),text:e.textContent}});
    assert.ok(v.inCard&&v.inView&&v.hit,`the last translation ("${v.text}") cannot be reached: ${JSON.stringify(v)}`);
    // the card scrolls inside, the page itself does not have to move for the answer buttons
    await p.evaluate(()=>scrollTo(0,0));
    for(const id of ['no','yes']){const b=await p.$eval('#'+id,e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]});
      assert.ok(b[0]>=0&&b[1]<=h,`#${id} is off screen at ${w}×${h}: ${b}`)}
    noErrors(a)}finally{await a.close()}
}])),
['the front of a card is not cut off either, and a wide card puts the sentences beside the character',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs',width:1280,state:{cdir:'zh',cflips:9}});
  try{const p=a.page;await p.setViewportSize({width:1280,height:800});
    await p.evaluate(pick,'种');await p.waitForSelector('#card .cfront');
    const f=await p.evaluate(()=>{const c=document.getElementById('card').getBoundingClientRect(),z=document.querySelector('#card .cfront').getBoundingClientRect();return z.top>=c.top&&z.bottom<=c.bottom});
    assert.ok(f,'the front character is outside the card');
    await p.click('#card');await p.waitForSelector('#card.flipped .cexin .exi');await p.waitForTimeout(600);   // after the flip animation
    const side=await p.evaluate(()=>{const m=document.querySelector('#card .cmain').getBoundingClientRect(),e=document.querySelector('#card .cback .cexin').getBoundingClientRect();return [m.left,m.right,e.left,e.right]});
    assert.ok(side[2]>=side[1]-1,'the sentences are not beside the character on a wide card: '+side);
    assert.equal(await p.$('#card [data-more]'),null,'a wide card folds a sentence away');
    noErrors(a)}finally{await a.close()}
}],
];
