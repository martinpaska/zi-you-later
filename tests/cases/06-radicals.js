// radicals.json (radicals/build.py, from Unicode Unihan kRSUnicode): every course character has its radical, and the
// radicals are the right ones; the stroke data says which strokes are the radical (radStrokes)
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),path=require('path');
const {read,ROOT}=require('../lib/scripts');
const json=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const R=json('radicals.json');
const num=c=>(R.c[c]||'').match(/^\d+/)?.[0];
const courses=()=>{const cin1=vm.runInNewContext(read('js/data-cin1.js')+';DATA_CIN1'),hsk1=vm.runInNewContext(read('js/data-hsk1.js')+';HSK1');
  const lazy=n=>vm.runInNewContext('const PACK_DATA={};'+read('packs/'+n+'.js')+';PACK_DATA.'+n);return {cin1,hsk1,hsk2:lazy('hsk2'),hsk3:lazy('hsk3')}};

module.exports=[
['the radicals of common characters are the Unihan ones (亻 氵 讠 钅 饣 阝 辶 …)',()=>{
  const want={好:'女',妈:'女',他:'人',汉:'水',语:'言',吃:'口',明:'日',们:'人',谢:'言',钱:'金',饭:'食',很:'彳',都:'邑',那:'邑',院:'阜',这:'辵'};
  const got=Object.fromEntries(Object.keys(want).map(c=>[c,R.r[num(c)]&&R.r[num(c)][0]]));
  assert.deepEqual(got,want);
  // the form inside the character: the simplified radical for 语 谢 钱 饭, the variant forms 亻 氵 阝 辶
  for(const [c,s] of [['语','讠'],['谢','讠'],['钱','钅'],['饭','饣']]){assert.ok(R.c[c].includes("'"),c+' should use the simplified radical: '+R.c[c]);assert.equal(R.r[num(c)][1],s)}
  for(const [c,v] of [['他','亻'],['们','亻'],['汉','氵'],['都','阝'],['那','阝'],['院','阝'],['这','辶']])assert.ok(R.r[num(c)][2].split(' ').includes(v),c+': '+v+' not among the forms '+R.r[num(c)][2]);
  // traditional forms have the same radical
  for(const [s,t] of [['语','語'],['这','這'],['们','們'],['钱','錢']])assert.equal(num(s),num(t),s+' '+t);
}],
['every character of every course has a radical, and every radical has its forms, pinyin, meaning, strokes and note',()=>{
  const C=courses(),miss=[];
  for(const [k,d] of Object.entries(C))for(const r of d.ch)for(const c of [r[1],r[2]])if(!R.c[c])miss.push(k+' '+c);
  assert.deepEqual(miss,[],'no radical for: '+miss.join(', '));
  for(const v of Object.values(R.c))assert.match(v,/^\d+'?\.-?\d+$/);
  for(const [n,r] of Object.entries(R.r)){assert.ok(+n>=1&&+n<=214,n);assert.equal(r.length,7,n);const [f,,,py,en,st,note]=r;
    assert.ok(f&&py&&en&&note&&st>=1&&st<=17,'radical '+n+': '+JSON.stringify(r))}
  for(const c of new Set(Object.values(R.c).map(v=>v.match(/^\d+/)[0])))assert.ok(R.r[c],'radical '+c+' is used but not described');
  assert.ok([...R.nc].every(c=>R.c[c]),'"nc" lists a character that is not in the courses');
}],
['the stroke data keeps radStrokes (from hanzi-writer-data), with stroke numbers inside the character',()=>{
  const S=Object.assign(json('strokes.json'),json('packs/hsk2-strokes.json'),json('packs/hsk3-strokes.json'));
  const withRad=Object.keys(R.c).filter(c=>S[c]&&S[c].radStrokes);
  assert.ok(withRad.length>=700,'only '+withRad.length+' characters have radStrokes');
  for(const c of withRad){const r=S[c].radStrokes;assert.ok(Array.isArray(r)&&r.length&&r.every(i=>Number.isInteger(i)&&i>=0&&i<S[c].strokes.length),c)}
  assert.deepEqual(S['汉'].radStrokes,[0,1,2]);assert.deepEqual(S['都'].radStrokes,[8,9]);
}],
['the Radicals screen is wired up: script loaded and cached, radicals.json cached, a Home tile, a What\'s new entry',()=>{
  const html=read('index.html'),sw=read('sw.js');
  assert.ok(html.includes('<script src="js/radicals.js"></script>'));assert.ok(html.includes('data-mode="radicals"'));
  assert.ok(sw.includes("'js/radicals.js'")&&sw.includes("'radicals.json'"));
  assert.match(read('js/news.js'),/go:\(\)=>radicals\(\)/);
  // the radical forms the screen shows are drawn in the app's own font
  assert.equal(read('fonts/radical-forms.txt').trim(),[...new Set(Object.values(R.r).flatMap(r=>[...(r[0]+r[1]+r[2]).replace(/ /g,'')]))].sort().join(''));
}],
];
