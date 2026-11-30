// Reading (js/reading.js, Chinese 1 only): the list of texts, the reader and the questions, which stamp the 读 seal
const assert=require('node:assert/strict');
const {open}=require('../lib/app');
const noErrors=a=>assert.deepEqual(a.errors,[],'\n'+a.errors.join('\n'));

module.exports=[
['Reading: a tile on Home in Chinese 1 only; reading.json is loaded when the screen opens, not before',async t=>{
  for(const pack of ['hsk1','hsk2']){const a=await open(t,{pack});
    try{assert.equal(await a.page.isVisible('#home [data-mode="reading"]'),false,pack+' shows the Reading tile');noErrors(a)}finally{await a.close()}}
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page,req=[];p.on('request',q=>{if(/reading\.json/.test(q.url()))req.push(q.url())});
    assert.equal(await p.isVisible('#home [data-mode="reading"]'),true);assert.equal(await a.text('#home [data-mode="reading"] b'),'Čtení');
    assert.equal(await p.evaluate(()=>RD),null,'loaded on startup');
    await p.click('#home [data-mode="reading"]');await p.waitForSelector('.rdcard');
    assert.equal(req.length,1);assert.equal(await p.$$eval('.rdl',x=>x.length),10);assert.equal(await p.$$eval('.rdcard',x=>x.length),20);
    assert.match(await a.text('.rdl .rdn'),/^0 \/ 2 přečteno$/);assert.match(await a.text('#mode'),/Lekce 1/);
    noErrors(a)}finally{await a.close()}
}],
['the reader: pinyin over tone-coloured characters, new words underlined, pīn, Překlad and 简/繁 switch, a word opens its meaning and ☆ stars it',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs',width:375});
  try{const p=a.page;await p.evaluate(()=>reading());await p.waitForSelector('.rdcard');
    await p.click('.rdcard[data-rt="2a"]');await p.waitForSelector('#rdtext');
    const n=await p.evaluate(()=>RD.byId.get('2a').lines.length);assert.equal(await p.$$eval('#rdtext .rdline',x=>x.length),n);
    assert.ok(await p.$$eval('#rdtext .rb .han[class*=" t"]',x=>x.length)>40,'characters are not coloured by tone');
    assert.ok(await p.$$eval('#rdtext .rdnew',x=>x.length)>5,'no new words underlined');
    assert.match(await a.text('#mode'),/Původní text najdeš v učebnici IC 1\/1, lekce 2\./);
    // the page is no wider than the phone
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'the page scrolls sideways');
    const pyShown=()=>p.$eval('#rdtext .rb small',e=>getComputedStyle(e).display!=='none');
    assert.equal(await pyShown(),true);await p.click('#rdpy');assert.equal(await pyShown(),false);await p.click('#rdpy');assert.equal(await pyShown(),true);
    assert.equal(await p.isVisible('#rdtext .rden'),false);await p.click('#rden');assert.equal(await p.isVisible('#rdtext .rden'),true);
    await p.click('[data-rsc="t"]');assert.match(await a.text('#rdtext'),/這/);await p.click('[data-rsc="s"]');assert.match(await a.text('#rdtext'),/这/);
    // 照片 (Lesson 2): its meaning and lesson, and the star of the flashcards
    await p.click('#rdtext .rdw:has-text("照")');await p.waitForSelector('.rdpop');
    assert.match(await a.text('.rdpop'),/photo/);assert.match(await a.text('.rdpop'),/Lekce 2/);
    assert.equal(await a.text('#rdpst'),'+ do kartiček ☆');await p.click('#rdpst');
    assert.equal(await p.evaluate(()=>starred(BYKEY.get('w:照片|zhàopiàn'))),true,'not starred');assert.equal(await a.text('#rdpst'),'★ Máš v kartičkách');
    await p.click('#rdpx');assert.equal(await p.$('.rdpop'),null);
    // a word that has two entries with one key shows the meaning of its own lesson: 号 in a date (Lesson 3), not the size (Lesson 9)
    await p.evaluate(()=>rdRead('3a'));await p.click('#rdtext .rdw:has-text("号")');assert.match(await a.text('.rdpop'),/Lekce 3/);
    noErrors(a)}finally{await a.close()}
}],
['questions: a wrong answer can be tried again, all answered stamps the 读 seal (stats.read), and the list shows it',async t=>{
  const a=await open(t,{pack:'cin1',lang:'cs'});
  try{const p=a.page;await p.evaluate(()=>reading());await p.waitForSelector('.rdcard');
    await p.evaluate(()=>rdRead('8a'));await p.click('#rdq');await p.waitForSelector('.rdq');
    const qs=await p.$$('.rdq');assert.ok(qs.length>=3);
    await (await qs[0].$('[data-o="1"]')).click();assert.match(await a.text('.rdq[data-q="0"] .rdqfb'),/Tohle ne/);
    for(const q of qs)await (await q.$('[data-o="0"]')).click();
    await p.waitForSelector('.rdres');assert.match(await a.text('.rdres'),/Přečteno · pečeť orazítkována/);
    assert.match(await a.text('.rdres'),new RegExp(`${qs.length-1} / ${qs.length} správně napoprvé`));
    assert.ok(await p.evaluate(()=>stats.read&&stats.read['8a']>0),'not saved');
    assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('ic-stats')).read['8a']>0),'not in localStorage');
    await p.click('#rdlist');await p.waitForSelector('.rdcard');
    assert.equal(await p.$eval('.rdcard[data-rt="8a"] .rdseal',e=>e.classList.contains('done')),true);
    assert.match(await a.text('.rdl:nth-child(8) .rdn'),/^1 \/ 2 přečteno$/);
    noErrors(a)}finally{await a.close()}
}],
['dark theme and English: the reader opens with no error and no Czech left',async t=>{
  const a=await open(t,{pack:'cin1',lang:'en',state:{theme:'dark'}});
  try{const p=a.page;await p.evaluate(()=>reading());await p.waitForSelector('.rdcard');await p.evaluate(()=>rdRead('10b'));
    assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');
    const txt=await a.text('#mode');assert.match(txt,/Whole text/);assert.match(txt,/textbook IC 1\/1, Lesson 10/);assert.ok(!/Přečti|Celý text/.test(txt));
    await p.evaluate(()=>rdQuiz('10b'));assert.match(await a.text('#mode'),/Fill in the gap from the text/);
    noErrors(a)}finally{await a.close()}
}]];
