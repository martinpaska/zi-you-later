// the course data and the JSON files the app loads (the build scripts check these too; this guards edits made by hand)
const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs'),path=require('path');
const {read,ROOT}=require('../lib/scripts');
const lit=(file,name)=>vm.runInNewContext(read(file)+';'+name);
const json=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
const isHan=c=>/[㐀-鿿]/.test(c);
const HSK1=lit('js/data-hsk1.js','HSK1'),CIN1=lit('js/data-cin1.js','DATA_CIN1');
// HSK 2 and up are loaded only when chosen (js/pack-load.js): packs/hsk<N>.js sets PACK_DATA.hsk<N>
const lazy=n=>vm.runInNewContext('const PACK_DATA={};'+read('packs/'+n+'.js')+';PACK_DATA.'+n);
// official counts: characters, words (two senses with one reading are one card: HSK 2 花1/花2), lessons, grammar points;
// the characters of the list that are in no word of that level (留 is in 留学 of HSK 3, 饺 in 饺子 of HSK 1)
const LEVELS={hsk2:{ch:125,wd:199,ls:17,gp:34,st:200,alone:'留'},hsk3:{ch:284,wd:500,ls:22,gp:58,st:300,alone:'饺'}};

module.exports=[
['HSK 1: 15 lessons, 246 characters, 300 words, every item in a lesson',()=>{
  const ls=HSK1.meta.lessons.map(x=>x.l);assert.equal(ls.length,15);assert.equal(HSK1.ch.length,246);assert.equal(HSK1.wd.length,300);
  for(const l of HSK1.meta.lessons){assert.ok(l.en&&l.zh&&l.seal,'lesson '+l.l+' lacks a title or seal');assert.ok(HSK1.wd.some(w=>w[0]===l.l),'lesson '+l.l+' has no words')}
  for(const x of [...HSK1.ch,...HSK1.wd])assert.ok(ls.includes(x[0]),'item in an unknown lesson: '+x.join(','));
  assert.equal(new Set(HSK1.meta.lessons.map(x=>x.seal)).size,15,'two lessons have the same seal');
}],
['HSK 1: no word or character twice; every character of the list is in a word; every meaning is filled in',()=>{
  const key=(k,a)=>k+':'+a.join('|'),seen=new Set(),dup=[];
  for(const c of HSK1.ch){const k=key('c',[c[1],c[3]]);if(seen.has(k))dup.push(k);seen.add(k);assert.ok(c[6],'no meaning: '+c[2])}
  for(const w of HSK1.wd){const k=key('w',[w[1],w[2]]);if(seen.has(k))dup.push(k);seen.add(k);assert.ok(w[4],'no meaning: '+w[1])}
  assert.deepEqual(dup,[],'twice: '+dup.join(' '));
  const inWords=new Set(HSK1.wd.flatMap(w=>[...w[1]].filter(isHan)));const lonely=[...HSK1.ch.map(c=>c[2]).filter(c=>!inWords.has(c))];   // (copied: arrays made inside the vm have another prototype)
  assert.deepEqual(lonely,[],'a character in no word of the list: '+lonely.join(''));   // (the other way round is fine: 店 and 饺 are in words, not in the official character list)
}],
['HSK 1 and Chinese 1: stroke data exists for every simplified character, in characters and in words (writing needs it)',()=>{
  const S=json('strokes.json'),need=new Set();   // (a traditional form without strokes is fine: the app falls back to the simplified one)
  for(const D of [HSK1,CIN1]){for(const c of D.ch)need.add(c[2]);for(const w of D.wd)for(const c of w[1])need.add(c)}
  const miss=[...need].filter(c=>isHan(c)&&!S[c]);assert.deepEqual(miss,[],'no strokes for: '+miss.join(''));
}],
['HSK 1: every sentence has one pinyin syllable per word and no leftover "?"',()=>{
  assert.ok(HSK1.st.length>=200);
  for(const [l,zh,py,en] of HSK1.st){assert.equal(zh.length,py.length,'tokens and pinyin differ: '+zh.join(''));zh.forEach((w,i)=>assert.ok(py[i]!=='?'||/^[，。？！、：]$/.test(w),'no pinyin for '+w+' in '+zh.join('')));assert.ok(en)}
}],
['HSK 1: every grammar point has its exercises, and the exercises are well formed',()=>{
  const G=HSK1.meta.grammar,D=json('grammar-hsk1.json'),lessons=new Set(HSK1.meta.lessons.map(x=>x.l));let points=0,qs=0;
  for(const [l,ps] of Object.entries(G)){assert.ok(lessons.has(l),'grammar for an unknown lesson '+l);
    ps.forEach((p,i)=>{points++;assert.ok(p.t&&p.ex&&p.pat&&p.eg.length>=2,`point ${l}-${i} is incomplete`);
      const d=D[l+'-'+i];assert.ok(d&&d.length>=8,`no exercises for ${l}-${i}`);
      for(const q of d){qs++;
        if(q[0]==='c'){assert.ok(q[1].includes('＿'),'gap missing in '+q[1]);assert.ok(q[2].length>=2&&new Set(q[2]).size===q[2].length,'choices of '+q[1])}
        else if(q[0]==='p'){assert.ok(q[1].length>=2&&new Set(q[1]).size===q[1].length,'sentences '+q[1].join(' '))}
        else if(q[0]==='o'){assert.ok(q[1].length>=2)}else assert.fail('unknown type '+q[0])}})}
  assert.equal(points,35);assert.ok(qs>=400,'exercises: '+qs);
  const stray=Object.keys(D).filter(k=>{const [l,i]=k.split('-');return !(G[l]&&G[l][+i])});assert.deepEqual(stray,[],'exercises without a point: '+stray.join(' '));
}],
['HSK 1 practice tests: 2 tests of 40 questions, every answer index inside its choices',()=>{
  const T=json('hsk1-tests.json');assert.equal(T.length,2);
  for(const t of T){let n=0;
    for(const k of ['l1','l2','l4','r4'])for(const q of t[k]){n++;assert.ok(q.k>=0&&q.k<q.o.length,`${t.n} ${k}: answer ${q.k} of ${q.o.length}`);assert.equal(q.o.length,3)}
    for(const k of ['l3','r1']){assert.equal(t[k].pics.length,6);assert.equal(new Set(t[k].pics).size,6,k+' pictures repeat');for(const q of t[k].q){n++;assert.ok(q.k>=0&&q.k<6)}}
    assert.equal(t.r2.ans.length,6);for(const q of t.r2.q){n++;assert.ok(q.k>=0&&q.k<6)}
    assert.equal(t.r3.words.length,6);for(const q of t.r3.q){n++;assert.ok(q.k>=0&&q.k<6);assert.ok(q.t.some(l=>l[1].includes('＿')),'r3 has no gap')}
    assert.equal(n,40,`test ${t.n}: ${n} questions`)}
}],
...Object.entries(LEVELS).flatMap(([n,L])=>[
[`${n.toUpperCase()}: ${L.ls} lessons, ${L.ch} characters, ${L.wd} words, every item in a lesson, one seal per lesson`,()=>{
  const D=lazy(n),ls=D.meta.lessons.map(x=>x.l);assert.equal(ls.length,L.ls);assert.equal(D.ch.length,L.ch);assert.equal(D.wd.length,L.wd);assert.equal(D.meta.id,n);
  for(const l of D.meta.lessons){assert.ok(l.en&&l.zh&&l.seal,'lesson '+l.l+' lacks a title or seal');assert.ok(D.wd.some(w=>w[0]===l.l),'lesson '+l.l+' has no words');assert.ok(D.ch.some(c=>c[2]===l.seal),'seal '+l.seal+' is not a character of '+n)}
  for(const x of [...D.ch,...D.wd])assert.ok(ls.includes(x[0]),'item in an unknown lesson: '+x.join(','));
  assert.equal(new Set(D.meta.lessons.map(x=>x.seal)).size,L.ls,'two lessons have the same seal');
  assert.ok(D.meta.write.length>0&&D.meta.write.every(c=>D.ch.some(x=>x[2]===c)),'characters to write that are not in the pack');
}],
[`${n.toUpperCase()}: no word or character twice, none from HSK 1 again, every meaning filled in`,()=>{
  const D=lazy(n),seen=new Set(),dup=[];
  for(const c of D.ch){const k='c:'+c[1]+'|'+c[3];if(seen.has(k))dup.push(k);seen.add(k);assert.ok(c[6]&&c[3]&&c[5],'no meaning or pinyin: '+c[2])}
  for(const w of D.wd){const k='w:'+w[1]+'|'+w[2];if(seen.has(k))dup.push(k);seen.add(k);assert.ok(w[4]&&!/variant of|erhua/.test(w[4]),'no meaning: '+w[1]+' '+w[4])}
  assert.deepEqual(dup,[],'twice: '+dup.join(' '));
  const h1=new Set(HSK1.ch.map(c=>c[2])),again=[...D.ch.map(c=>c[2]).filter(c=>h1.has(c))];assert.deepEqual(again,[],'HSK 1 characters again: '+again.join(''));
  const inWords=new Set(D.wd.flatMap(w=>[...w[1]])),lonely=D.ch.map(c=>c[2]).filter(c=>!inWords.has(c)).join('');
  assert.equal(lonely,L.alone,'characters in no word of the level');
}],
[`${n.toUpperCase()}: stroke data for every simplified character comes from strokes.json or the pack's own file, which adds nothing strokes.json has`,()=>{
  const D=lazy(n),S=json('strokes.json'),own=json('packs/'+n+'-strokes.json'),need=new Set();
  for(const c of D.ch)need.add(c[2]);for(const w of D.wd)for(const c of w[1])need.add(c);
  const miss=[...need].filter(c=>isHan(c)&&!S[c]&&!own[c]);assert.deepEqual(miss,[],'no strokes for: '+miss.join(''));
  const both=Object.keys(own).filter(c=>S[c]);assert.deepEqual(both,[],'already in strokes.json: '+both.join(''));
  assert.ok(fs.existsSync(path.join(ROOT,'fonts/ziyoukai-'+n+'.woff2')),'no font for '+n);
}],
[`${n.toUpperCase()}: every sentence has one pinyin syllable per word, and the sentences use no word above the level`,()=>{
  const D=lazy(n);assert.ok(D.st.length>=L.st,'sentences: '+D.st.length);
  for(const [l,zh,py,en] of D.st){assert.equal(zh.length,py.length,'tokens and pinyin differ: '+zh.join(''));zh.forEach((w,i)=>assert.ok((py[i]!=='?'||/^[，。？！、：]$/.test(w))&&!w.includes('|'),'no pinyin for '+w+' in '+zh.join('')));assert.ok(en&&D.meta.lessons.some(x=>x.l===l))}
}],
[`${n.toUpperCase()}: every grammar point has its exercises, and the exercises are well formed`,()=>{
  const D=lazy(n),G=D.meta.grammar,X=json('packs/'+n+'-grammar.json'),lessons=new Set(D.meta.lessons.map(x=>x.l));let points=0;
  for(const [l,ps] of Object.entries(G)){assert.ok(lessons.has(l),'grammar for an unknown lesson '+l);
    ps.forEach((p,i)=>{points++;assert.ok(p.t&&p.ex&&p.pat&&p.src&&p.eg.length>=2,`point ${l}-${i} is incomplete`);
      const d=X[l+'-'+i];assert.ok(d&&d.length>=6,`too few exercises for ${l}-${i}`);
      for(const q of d){if(q[0]==='c'){assert.ok(q[1].includes('＿'),'gap missing in '+q[1]);assert.ok(q[2].length>=2&&new Set(q[2]).size===q[2].length,'choices of '+q[1]);assert.ok(!q[2].some(o=>o.includes('|')))}
        else if(q[0]==='p')assert.ok(q[1].length>=2&&new Set(q[1]).size===q[1].length,'sentences '+q[1].join(' '));else if(q[0]==='o')assert.ok(q[1].length>=2&&!q[1].some(t=>t.includes('|')));else assert.fail('unknown type '+q[0])}})}
  assert.equal(points,L.gp);
  const stray=Object.keys(X).filter(k=>{const [l,i]=k.split('-');return !(G[l]&&G[l][+i])});assert.deepEqual(stray,[],'exercises without a point: '+stray.join(' '));
}]]),
['HSK 2 and up are not loaded on startup: not linked in index.html, not in the service worker\'s CORE',()=>{
  const html=read('index.html'),core=read('sw.js').match(/const CORE=\[([\s\S]*?)\];/)[1];
  for(const f of fs.readdirSync(path.join(ROOT,'packs')))assert.ok(!html.includes(f)&&!core.includes(f),f+' would load for everyone');
  const L=vm.runInNewContext(read('js/pack-load.js').replace(/document\.write/g,'(()=>{})').replace(/localStorage/g,'({getItem:()=>null})')+';LAZY_PACKS',{HSK1:{}});
  assert.deepEqual([...L],Object.keys(LEVELS));for(const n of L)assert.ok(fs.existsSync(path.join(ROOT,'packs',n+'.js')),n+' is missing');
}],
['Chinese 1: the Intro and lessons 1–10, with characters and words, and the other JSON files parse',()=>{
  const ls=new Set(['I',...Array.from({length:10},(_,i)=>String(i+1))]);
  for(const x of [...CIN1.ch,...CIN1.wd])assert.ok(ls.has(String(x[0])),'unknown lesson '+x[0]);
  for(const l of ls)assert.ok(CIN1.ch.some(c=>String(c[0])===l),'no characters in lesson '+l);
  assert.ok(CIN1.ch.length>=390&&CIN1.wd.length>=360&&CIN1.st.length>=150);
  for(const f of ['examples.json','phonetics.json','grammar1.json','reading.json','grammar-practice.json','strokes.json','manifest.webmanifest'])json(f);
}],
['Chinese 1 reading texts (reading.json): two per lesson; every word is a course word of that lesson or earlier, a name, a number or 你们/他们/她们; the pinyin is the word list\'s',()=>{
  // the same gate as reading/build.py, done again on the built file (it guards hand edits of reading.json and of the word list)
  const R=json('reading.json').texts,src=read('reading/texts.txt'),NUM=/^[零一二三四五六七八九十百两]+$/,COMP={'你们':'nǐmen','他们':'tāmen','她们':'tāmen'};
  const G=vm.runInNewContext(read('js/grammar-data.js')+';GRAMMAR_CIN1',{HSK:null}),gl={};for(const [l,ps] of Object.entries(G))for(const p of ps)gl[p.t]=+l;
  const W=new Map();for(const w of CIN1.wd){const k='w:'+w[1]+'|'+w[2];W.set(k,[...(W.get(k)||[]),w])}const C=new Map(CIN1.ch.map(c=>['c:'+c[1]+'|'+c[3],c]));
  // every reading of a word as it may stand in a text: 点(儿) diǎn / diǎnr, 太…了 tài / le, 唱歌(儿) chàng / gē (verb + object apart)
  const forms=(w,p)=>{const out=[];const add=(a,b)=>{out.push([a,b.trim()]);const zs=[...a],ps=b.trim().split(/\s+/);if(zs.length===ps.length&&ps.length>1)zs.forEach((z,i)=>out.push([z,ps[i]]))};
    const both=(a,b)=>{const m=a.match(/^(.*)\((.*)\)(.*)$/),n=b.match(/^(.*)\((.*)\)(.*)$/);if(m){add(m[1]+m[3],n?n[1]+n[3]:b);add(m[1]+m[2]+m[3],n?n[1]+n[2]+n[3]:b)}else add(a,b)};
    const ws=w.split('…'),ps=p.split('…');ws.forEach((x,i)=>both(x.trim(),ps[i]||''));return out};
  let texts=0;const bad=[];
  assert.deepEqual(Object.keys(R),['1','2','3','4','5','6','7','8','9','10']);
  for(const [l,ts] of Object.entries(R)){assert.deepEqual(ts.map(t=>t.id),[l+'a',l+'b'],'texts of lesson '+l);
    for(const t of ts){texts++;const where=t.id;
      assert.ok(t.title&&['dialogue','diary','letter','email'].includes(t.kind)&&t.min>0&&t.lines.length>=6&&t.lines.length<=12,where+': title, kind, length');
      assert.ok(src.includes('=== '+t.id+'\ntitle: '+t.title+'\n'),where+': reading.json is older than reading/texts.txt (run python3 reading/build.py)');
      for(const g of t.grammar)assert.ok(gl[g]&&gl[g]<=+l,where+': grammar point not taught by lesson '+l+': '+g);
      if(t.kind==='dialogue')assert.ok(new Set(t.lines.map(x=>x.sp&&x.sp[0])).size>=2,where+': a dialogue with one speaker');
      const all=t.lines.map(x=>x.w.map(w=>w[0]).join(''));
      for(const line of t.lines){assert.ok(line.en,where+': a line without translation');
        for(const w of line.w){const [zh,py,wl,k0,gloss]=w;
          if(!/[㐀-鿿]/.test(zh)){assert.ok(/^[，。？！、：“”]$/.test(zh),where+': punctuation '+zh);continue}
          if(!wl){   // not a course word: a name, a number or 你们
            if(COMP[zh]){if(+l<3||py!==COMP[zh])bad.push(where+' '+zh);continue}
            if(NUM.test(zh)){if(gloss!==String(+gloss)||(k0&&!C.has(k0))||(zh.includes('百')&&+l<9)||(zh.length>1&&+l<3))bad.push(where+' number '+zh+' (百 is Lesson 9, numbers above ten Lesson 3)');continue}
            if(gloss!=='name'||!/^[A-ZĀÁǍÀ]/.test(py))bad.push(where+' not a word: '+zh+' '+py);continue}
          const k=k0||'w:'+zh+'|'+py,xs=W.get(k)||[],x=xs.find(e=>+e[0]===wl)||xs[0];
          if(!x){bad.push(where+' no such word: '+k);continue}
          if(+x[0]!==wl||wl>+l){bad.push(`${where} ${zh}: lesson ${x[0]} (text ${l}, says ${wl})`);continue}
          const f=forms(x[1],x[2]).filter(([a])=>a===zh).map(([,b])=>b);
          // the tone changes the app's sentences show: 不 bú/bu, 个 ge
          const ok=f.includes(py)||(zh==='不'&&['bú','bu'].includes(py))||(zh==='个'&&py==='ge');
          if(!ok)bad.push(`${where} ${zh} ${py}: the word list has ${x[1]} ${x[2]}`)}}
      assert.ok(t.q.length>=3&&t.q.length<=4,where+': '+t.q.length+' questions');
      for(const q of t.q){assert.ok(q.o.length>=3&&new Set(q.o).size===q.o.length,where+': options '+q.o);
        if(q.t==='mc')assert.ok(/\?$/.test(q.q),where+': '+q.q);
        else{assert.equal(q.t,'gap');const s=q.w.map(w=>w[0]).join('');assert.ok(all.some(a=>a.includes(s)),where+': the gap sentence is not in the text: '+s);
          for(const [a,b] of q.g){assert.ok(a>=0&&b<=q.w.length&&a<b,where+': gap range');assert.equal(q.w.slice(a,b).map(w=>w[0]).join(''),q.o[0],where+': the gap is not the right answer')}}}}}
  assert.deepEqual(bad,[],'\n'+bad.join('\n'));assert.equal(texts,20);
}],
['Chinese 1: exactly 80 extra words ("s"), with stroke data, traditional forms and valid pinyin, none of them in a lesson\'s count',()=>{
  const X=CIN1.wd.filter(w=>w[5]==='s'),core=CIN1.wd.filter(w=>w[5]!=='s'),S=json('strokes.json');
  assert.equal(X.length,80,'extra words: '+X.length);
  assert.deepEqual([...new Set(CIN1.wd.map(w=>w[5]))].sort(),['m','p','s'],'the 6th field of a word is m, p or s');
  assert.ok(X.some(w=>w[1]==='骑摩托车')&&X.some(w=>w[1]==='骑自行车'),'骑摩托车 and 骑自行车 are extra words');
  const per={};for(const w of X)per[w[0]]=(per[w[0]]||0)+1;
  assert.deepEqual(per,{1:11,2:8,3:4,4:4,5:6,6:10,7:8,8:8,9:14,10:7},'extra words per lesson');
  // none is also a word of the lessons, and the lessons keep their 361 different words (the count on the course card)
  const coreH=new Set(core.map(w=>w[1])),again=[...X.filter(w=>coreH.has(w[1])).map(w=>w[1])];assert.deepEqual(again,[],'also a lesson word: '+again.join(' '));
  assert.equal(new Set(core.map(w=>w[1]+'|'+w[2])).size,361,'lesson words');
  assert.equal(new Set(X.map(w=>w[1])).size,80,'an extra word twice');
  // stroke data for every character, simplified and traditional
  const miss=[...new Set(X.flatMap(w=>[...w[1]].flatMap(c=>[c,CIN1.t2[c]||c])))].filter(c=>isHan(c)&&!S[c]);assert.deepEqual(miss,[],'no strokes for: '+miss.join(''));
  // pinyin: only real syllables of Mandarin (with an allowed tone, or neutral), one per character (儿 of erhua is part of the syllable)
  const V='aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ',SYL=new RegExp(`(?:[zcs]h|[bpmfdtnlgkhjqxrzcsyw])?[${V}]+(?:ng(?![${V}])|n(?![${V}])|r(?![${V}]))?`,'gi');
  const MK={};'āáǎàa ēéěèe īíǐìi ōóǒòo ūúǔùu ǖǘǚǜü'.split(' ').forEach(g=>[...g].forEach((c,i)=>MK[c]=[g[4],i<4?i+1:0]));
  const OK={};for(const l of read('phonetics/syllables.txt').split('\n'))if(l&&l[0]!=='#'){const t=l.trim().split(/\s+/);for(let i=0;i+1<t.length;i+=2)OK[t[i]]=t[i+1]}
  for(const [,h,p] of X){const plain=p.replace(/\(r\)$/,''),syl=plain.match(SYL)||[];
    assert.match(plain.replace(SYL,''),/^(T-)?[\s']*$/,'stray letters in '+p);
    for(const m of syl){let b='',tone=0;for(const c of m.toLowerCase()){if(MK[c]){b+=MK[c][0];tone=tone||MK[c][1]}else b+=c}
      if(b.endsWith('r')&&b!=='er')b=b.slice(0,-1);
      assert.ok(OK[b]!==undefined||/^(yi|wu|yu|ya|ye|yao|you|yan|yin|yang|ying|yong|wa|wo|wai|wei|wan|wen|wang|weng|yue|yuan|yun|ju|qu|xu|jue|que|xue|juan|quan|xuan|jun|qun|xun|zhi|chi|shi|ri|zi|ci|si)$/.test(b),'not a syllable: '+m+' in '+p);
      if(tone&&OK[b])assert.ok(OK[b].includes(String(tone)),`${m} (${b}${tone}) in ${p}`)}
    const n=[...h.replace('(儿)','')].filter(isHan).length-(/r$/.test(plain)&&h.includes('儿')?1:0);
    assert.equal(syl.length,n,'syllables and characters differ: '+h+' '+p)}
}],
['strings-cs.js: every Czech string is a non-empty string (a hole or a stray value breaks the translator)',()=>{
  const CS=lit('js/strings-cs.js','CS'),bad=Object.entries(CS).filter(([k,v])=>typeof v!=='string'||!v.trim()||!k.trim());
  assert.deepEqual(bad.slice(0,5),[]);assert.ok(Object.keys(CS).length>=700,'only '+Object.keys(CS).length+' strings');
}],
['every word of every course (Chinese 1, HSK 1–3) gets a flashcard sentence, by the card\'s own logic (js/examples.js examplesShort)',()=>{
  // the extra words ("s", Chinese 1) may have none: they are counted, not required
  const courses={cin1:[CIN1,json('examples.json')],hsk1:[HSK1,[]],hsk2:[lazy('hsk2'),[]],hsk3:[lazy('hsk3'),[]]},miss=[];let supp=0;
  for(const [n,[D,ex]] of Object.entries(courses)){
    const ctx=vm.createContext({PACK:'test',ORD:l=>l==='I'?0:+l,toTrad:s=>s,document:{addEventListener(){}},JSON});
    vm.runInContext('const ST=JSON.parse(st).map(([l,zh,py,en],i)=>({l:String(l),zh,py,en,id:i}));',Object.assign(ctx,{st:JSON.stringify(D.st)}));
    vm.runInContext(read('js/examples.js'),ctx);
    vm.runInContext('EX=JSON.parse(ex).map(([l,zh,py,en],i)=>({l:String(l),zh,py,en,id:"x"+i,ex:true}))',Object.assign(ctx,{ex:JSON.stringify(ex)}));
    for(const [l,s,,,,kd] of D.wd){ctx.x={l:String(l),s};const got=vm.runInContext('examplesShort(x,1)',ctx).length;
      if(!got){if(kd==='s')supp++;else miss.push(n+' '+l+':'+s)}}}
  assert.deepEqual(miss,[],'no sentence on the card: '+miss.join(' '));
  assert.ok(supp<=80,'extra words without a sentence: '+supp);
}],
// a flashcard in EN→中 shows the English of its example sentences: two different Chinese sentences with one translation
// look like the same sentence twice, and the learner can't tell which Chinese is meant
['Sentences: no two different Chinese sentences of a course share one English translation (Chinese 1: st and examples.json; HSK 1–3: st)',()=>{
  const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
  const courses={cin1:[...CIN1.st,...json('examples.json')],hsk1:HSK1.st,hsk2:lazy('hsk2').st,hsk3:lazy('hsk3').st},bad=[];
  for(const [n,st] of Object.entries(courses)){const m=new Map();
    for(const [,zh,,en] of st){const k=norm(en),z=zh.join('');if(!m.has(k))m.set(k,new Set());m.get(k).add(z)}
    for(const [en,zs] of m)if(zs.size>1)bad.push(`${n}: "${en}" = ${[...zs].join(' / ')}`)}
  assert.deepEqual(bad,[],'one translation for different sentences:\n'+bad.join('\n'));
}]];
