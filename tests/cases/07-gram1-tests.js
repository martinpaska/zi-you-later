// Chinese Grammar I – tests (js/data-gram1.js, built by gram1-tests/build.py): the units, the counts, the pinyin of the
// polyphones, and that these sentences stay out of the Chinese 1 data and its example sentences
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),path=require('path');
const {read,ROOT}=require('../lib/scripts');
const G=vm.runInNewContext(read('js/data-gram1.js')+';GRAM1T'),CIN1=vm.runInNewContext(read('js/data-cin1.js')+';DATA_CIN1');
const PUNCT=/^(?:[，。？！、：／“”]|—+)$/;
const sents=()=>G.st.map(([u,k,n,zh,py,cz,note])=>({u,k,n,zh:[...zh],py:[...py],cz,note}));   // (copied: arrays made inside the vm have another prototype)

module.exports=[
['10 units in order with the dates of the official tests (no Test 5, the midterm in its place; the end-of-term test last), 145 sentences from the tests and 123 new ones',()=>{
  assert.deepEqual([...G.u.map(u=>u.n+' · '+u.d)],['Test 1 · 24. 9.','Test 2 · 1. 10.','Test 3 · 8. 10.','Test 4 · 15. 10.','Midterm · 22. 10.','Test 6 · 5. 11.','Test 7 · 12. 11.','Test 8 · 26. 11.','Test 9 · 3. 12.','End-of-term test · 10. 12.']);
  assert.deepEqual([...G.u.filter(u=>u.mid).map(u=>u.id+':'+u.s)],['mid:Midterm','fin:Final']);
  const S=sents(),count=(u,k)=>S.filter(s=>s.u===u&&s.k===k).length;
  assert.equal(S.filter(s=>s.k==='t').length,145);assert.equal(S.filter(s=>s.k==='n').length,123);
  assert.deepEqual([...G.u.map(u=>[count(u.id,'t'),count(u.id,'n')])],[[9,12],[12,12],[12,12],[12,12],[24,14],[14,12],[12,12],[12,12],[12,13],[26,12]]);
  for(const s of S){assert.ok(G.u.some(u=>u.id===s.u),'unknown unit '+s.u);assert.ok(s.cz,'no Czech: '+s.zh.join(''));assert.equal(s.k==='t',!!s.n,'a test sentence has its number, a new one none: '+s.zh.join(''))}
}],
['every word has its pinyin; the polyphones are read as taught (得 děi/de, 觉 jiào/jué, 还, 了, 行, 便宜, 为什么)',()=>{
  const S=sents(),read={};
  for(const s of S){assert.equal(s.zh.length,s.py.length,'words and pinyin differ: '+s.zh.join(''));
    s.zh.forEach((w,i)=>{const p=s.py[i];assert.ok(p&&(PUNCT.test(w)||/[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(p)),'no pinyin for '+w+' in '+s.zh.join(''));(read[w]=read[w]||new Set()).add(p)})}
  const one=(w,p)=>assert.deepEqual([...read[w]],[p],w+': '+[...read[w]]);
  one('觉','jiào');one('觉得','juéde');one('还','hái');one('还是','háishi');one('了','le');one('行','xíng');one('便宜','piányi');one('为什么','wèishénme');one('睡觉','shuì jiào');
  assert.deepEqual([...read['得']].sort(),['de','děi']);
  // 得 is děi (must) right before a verb, de after one (a complement)
  for(const s of S)s.zh.forEach((w,i)=>{if(w!=='得')return;const must=/mus/i.test(s.cz);assert.equal(s.py[i],must?'děi':'de',s.zh.join(''))});
  // the words of the Chinese 1 list keep its pinyin
  const wd={};for(const [,w,p] of CIN1.wd)if(!/[(…]/.test(w))wd[w]=p.replace(/[\s']/g,'').toLowerCase();
  for(const s of S)s.zh.forEach((w,i)=>{if([...w].length>1&&wd[w])assert.equal(s.py[i].replace(/[\s']/g,'').toLowerCase(),wd[w],w+' in '+s.zh.join(''))});
}],
['the sentences are not Chinese 1 data: those with words from outside the textbook are not in DATA_CIN1 or examples.json, and no Chinese 1 build script or card reads them',()=>{
  const OUT=['笨','桌子','斤','包','这些','捷克','本','高','汉语'];   // (a few new sentences are the same as Chinese 1 ones, which is fine)
  const S=new Set(sents().filter(s=>s.zh.some(w=>OUT.includes(w))).map(s=>s.zh.join('')));assert.equal(S.size,17);
  const ex=JSON.parse(fs.readFileSync(path.join(ROOT,'examples.json'),'utf8'));
  assert.deepEqual(Array.from(CIN1.st,s=>s[1].join('')).filter(z=>S.has(z)),[]);assert.deepEqual(ex.map(s=>s[1].join('')).filter(z=>S.has(z)),[]);
  for(const f of ['examples/build.py','grammar1/build.py','grammar-practice/build.py','reading/build.py'])
    if(fs.existsSync(path.join(ROOT,f)))assert.ok(!/gram1-tests|data-gram1|GRAM1T/.test(read(f)),f+' reads the Grammar I tests');
  assert.ok(!/GRAM1T/.test(read('js/items.js')+read('js/examples.js')),'the cards take example sentences from the Grammar I tests');
}],
];
