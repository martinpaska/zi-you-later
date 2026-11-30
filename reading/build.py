# Builds ../reading.json (the reading texts of Chinese 1, screen "Reading"/"Čtení") from reading/texts.txt, and checks them.
#   pip install pypinyin==0.55.0 fonttools brotli   (fonttools/brotli only for the font check; it is skipped without them)
#   python3 reading/build.py            build reading.json, print every problem, exit 1 if there is one
#   python3 reading/build.py --print    also print each text segmented, with pinyin (for proofreading)
#
# The gates (see the header of texts.txt for the format):
#  1. Vocabulary: each line is segmented against the course vocabulary (js/data-cin1.js, longest match first). Every word must
#     be a word of the text's lesson or an earlier one, a name declared in the text, a number, or one of the few forms in
#     COMPOSE (他们, 你们 …: a pronoun + 们, from Lesson 3 on, when 我们 is taught). Anything else stops the build.
#  2. Grammar: the grammar points named for a text must be points of GRAMMAR_CIN1 (js/grammar-data.js) of that lesson or earlier.
#  3. Pinyin: from the app's own word data. A word with two entries (得 de/děi, 要 L5/L6, 那 "that"/"then") and a one-character
#     word with more than one reading in pypinyin (了 好 的 还 都 行 教 …) must be marked by hand in the text, and the mark must be
#     one of the word's entries; the particles in FIXED have one reading as particles. 一 and 不 change tone by rule, like in the
#     app's sentences (yí ge, bú shì, bu between two equal words: 忙不忙); 个 after a number or 这/那/哪/几 is ge, like in the app's
#     sentences. Names: the pinyin given in the text is compared with pypinyin.
#  4. Questions: 3–4 per text; a gap's right answer, put into the gap, is a part of a line of the text (whole words), and no wrong
#     option put into the gap is; options are course words of the lesson or earlier.
#  5. Every character (simplified and traditional) is in the app's handwriting font fonts/ziyoukai.woff2.
import json,re,os,sys
from pypinyin import pinyin,Style
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(root,'js','data-cin1.js'),encoding='utf8').read()
i=src.index('const DATA_CIN1=');D=json.loads(src[i+len('const DATA_CIN1='):src.index('\n',i)].rstrip(';'))
T2=D['t2'];trad=lambda s:''.join(T2.get(c,c) for c in s)
LESSONS=[str(n) for n in range(1,11)]

# ---------- vocabulary: word -> entries {p (pinyin), l (lesson), k (item key in the app), en, part (a piece of 太…了 etc.)}
LEX={}
def add(w,p,l,k,en,part=False):LEX.setdefault(w,[]).append(dict(p=p.strip(),l=int(l),k=k,en=en,part=part))
for l,word,p,pos,en,kd in D['wd']:
    k='w:'+word+'|'+p
    if '…' in word:
        for a,b in zip(word.split('…'),p.split('…')):add(a.strip(),b,l,k,en,True)
        continue
    m=re.match(r'^(.*)\((.*)\)(.*)$',word)
    if m:
        a,b,c=m.groups();pm=re.match(r'^(.*)\((.*)\)(.*)$',p);pa,pb,pc=pm.groups() if pm else (p,'','')
        add(a+c,(pa+pc).replace('  ',' '),l,k,en);add(a+b+c,(pa+pb+pc).replace('  ',' '),l,k,en);continue
    add(word,p,l,k,en)
CHAR={}   # characters (for the numbers): simplified -> (key, pinyin, meaning)
for l,t,s,p,tone,syl,en in D['ch']:CHAR.setdefault(s,('c:'+t+'|'+p,p,en))
SPLIT={'唱':('唱歌(儿)','chàng'),'歌':('唱歌(儿)','gē')}   # halves of a detachable verb + object word (唱什么歌, Lesson 4)
for h,(word,p) in SPLIT.items():
    e=next(x for x in D['wd'] if x[1]==word);LEX.setdefault(h,[]).append(dict(p=p,l=int(e[0]),k='w:'+e[1]+'|'+e[2],en=e[4],part=True))
SURNAMES={'王':'Wáng','李':'Lǐ','马':'Mǎ','田':'Tián','金':'Jīn'}   # may be wrong options of a gap without being in the text
COMPOSE={'你们':('nǐmen','you (plural)',3),'他们':('tāmen','they, them',3),'她们':('tāmen','they, them (female)',3)}
# characters with more than one reading in modern standard Mandarin that a beginner's text can meet (pypinyin's own lists are far
# wider: 是 tí, 有 yòu …). As a one-character word each must be marked with the reading meant; in longer words the word data decides.
POLY=set('的得地了觉还都长行好要为便和只中种教少分空乐发差着重相数当假将调转干几给那哪')
NUM='零一二三四五六七八九十百两'
DIG={'零':'líng','一':'yī','二':'èr','三':'sān','四':'sì','五':'wǔ','六':'liù','七':'qī','八':'bā','九':'jiǔ','十':'shí','百':'bǎi','两':'liǎng'}
PUN={'，':',','。':'.','？':'?','！':'!','、':',','：':':','“':'“','”':'”'}
TONEV={c:t+1 for g in ['āáǎà','ēéěè','īíǐì','ōóǒò','ūúǔù','ǖǘǚǜ'] for t,c in enumerate(g)}
def tone(p):
    for c in p:
        if c in TONEV:return TONEV[c]
    return 0
def numpy(w):
    # 二十一 èrshíyī, 一百二十 yìbǎi èrshí, 三百 sānbǎi, 两百 liǎngbǎi; 一 inside a number keeps its first tone, except 一百
    out=[];k=0
    while k<len(w):
        c=w[k]
        p='yì' if c=='一' and k+1<len(w) and w[k+1]=='百' else DIG[c]
        if out and out[-1]!=' ' and p[0] in 'aeoāáǎàēéěèōóǒò':p="'"+p
        out.append(p)
        if c=='百' and k+1<len(w):out.append(' ')
        k+=1
    return ''.join(out).replace(' ','  ').replace('  ',' ')
def numen(w):
    v=0;cur=0
    for c in w:
        if c=='百':v+=(cur or 1)*100;cur=0
        elif c=='十':v+=(cur or 1)*10;cur=0
        else:cur={'零':0,'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'两':2}[c]
    return str(v+cur)

# ---------- grammar points of each lesson
GT={};cur=None
g=src  # (not used)
gsrc=open(os.path.join(root,'js','grammar-data.js'),encoding='utf8').read()
gsrc=gsrc[gsrc.index('const GRAMMAR_CIN1='):gsrc.index('const GRAMMAR=')]
for line in gsrc.split('\n'):
    m=re.match(r"^'(\d+)':\[",line)
    if m:cur=int(m.group(1))
    for t in re.findall(r"\{t:'((?:[^'\\]|\\.)*)'",line):GT[t.replace("\\'","'")]=cur

# ---------- the font
FONT=None
DATA_TRAD={c for w in D['wd'] for c in trad(w[1])}|{c[1] for c in D['ch']}
try:
    from fontTools.ttLib import TTFont
    FONT={chr(c) for c in TTFont(os.path.join(root,'fonts','ziyoukai.woff2')).getBestCmap()}
except Exception as e:print('(font check skipped: %s)'%e)

errs=[]
def err(where,msg):errs.append(where+': '+msg)

def parse(text):
    """'我懂了{le}！' -> chars with marks: [(char, mark or None, forced break before)]"""
    out=[];brk=False;k=0
    while k<len(text):
        c=text[k]
        if c==' ':brk=True;k+=1;continue
        if c=='{':
            j=text.index('}',k);out[-1][1]=text[k+1:j];k=j+1;continue
        out.append([c,None,brk]);brk=False;k+=1
    return out

def segment(text,lesson,names,where,strict=True):
    """the words of a line: [zh, pinyin, key, lesson of the entry (0: name/number/…), gloss] (pinyin before tone rules)"""
    cs=parse(text);s=''.join(c[0] for c in cs);toks=[];k=0
    while k<len(s):
        c=s[k]
        if c in PUN:toks.append(dict(w=c,p=PUN[c],k='',l=0,en='',mark=None,kind='pun'));k+=1;continue
        cand=None
        # names first, then numbers (not 两 alone: that is a word), then the longest word, then pronoun + 们
        for n in sorted(names,key=len,reverse=True):
            if s.startswith(n,k):cand=('name',n);break
        if not cand:
            # the longest of: a number (not 两 alone: that is a word), a word, pronoun + 们; a word wins a tie (十二 shí'èr)
            m=re.match('['+NUM+']+',s[k:]);num=m.group(0) if m and m.group(0)!='两' else ''
            for L in range(min(8,len(s)-k),0,-1):
                w=s[k:k+L]
                if w in LEX or w in COMPOSE:cand=('lex' if w in LEX else 'comp',w);break
            if num and (not cand or len(num)>len(cand[1])):cand=('num',num)
        if not cand:err(where,'"%s" (in %s) is not a course word, a name of the text or a number'%(c,s));k+=1;continue
        kind,w=cand;n=len(w)
        # a forced break (a space) inside the match: shorten it
        for j in range(1,n):
            if cs[k+j][2]:
                w=w[:j];n=j
                if kind=='lex' and w not in LEX:err(where,'"%s" after a forced break is not a word'%w)
                break
        marks=[cs[k+j][1] for j in range(n)]
        if any(marks[:-1]):err(where,'a reading mark inside the word "%s": put it after the whole word'%w)
        toks.append(dict(w=w,mark=marks[-1],kind=kind));k+=n
    out=[]
    for t in toks:
        w,mark,kind=t['w'],t['mark'],t['kind']
        if kind=='pun':out.append(t);continue
        if kind=='name':
            p=names[w]
            if mark:err(where,'a name needs no mark: '+w)
            out.append(dict(w=w,p=p,k='',l=0,en='name',kind=kind));continue
        if kind=='num':
            if mark:err(where,'a number needs no mark: '+w)
            # numbers: 0–99 are taught in Lesson 3 (the digits in the Intro), 百 "hundred" is a word of Lesson 9
            if '百' in w and lesson<min(e['l'] for e in LEX['百']):err(where,'"%s": 百 is a word of Lesson %d'%(w,min(e['l'] for e in LEX['百'])))
            if len(w)>1 and lesson<3:err(where,'"%s": numbers above ten come in Lesson 3'%w)
            ch=CHAR.get(w) if len(w)==1 else None
            out.append(dict(w=w,p=numpy(w),k=ch[0] if ch else '',l=0,en=numen(w),kind=kind));continue
        if kind=='comp':
            p,en,l0=COMPOSE[w]
            if lesson<l0:err(where,'"%s" only from Lesson %d'%(w,l0))
            out.append(dict(w=w,p=p,k='',l=0,en=en,kind=kind));continue
        es=[e for e in LEX[w] if e['l']<=lesson]
        if not es:err(where,'"%s" is a word of Lesson %d, after Lesson %d'%(w,min(e['l'] for e in LEX[w]),lesson));out.append(dict(w=w,p='?',k='',l=0,en='',kind=kind));continue
        whole=[e for e in es if not e['part']]
        if whole:es=whole   # 了 the particle (L5) before 了 of 太…了 (L3); 的 before 的 of 如果…的话
        if not strict:mark=mark or None
        if mark:
            mp,ml=(mark.split('@')+[None])[:2]
            pick=[e for e in es if (not mp or e['p']==mp) and (not ml or str(e['l'])==ml)]
            if not pick:err(where,'"%s{%s}": the word has no such entry up to Lesson %d (entries: %s)'%(w,mark,lesson,', '.join('%s L%d'%(e['p'],e['l']) for e in es)));pick=es
            if len(pick)>1 and len({(e['p'],e['en']) for e in pick})>1:err(where,'"%s{%s}" is still ambiguous: add @lesson'%(w,mark))
            e=pick[0]
        elif not strict:e=es[0]
        else:
            if len({(e['p'],e['en']) for e in es})>1:err(where,'"%s" has more than one entry up to Lesson %d (%s): mark it, e.g. %s{%s@%d}'%(w,lesson,'; '.join('%s L%d %s'%(e['p'],e['l'],e['en'][:20]) for e in es),w,es[0]['p'],es[0]['l']))
            if len(w)==1 and w in POLY:
                rs={r for r in pinyin(w,heteronym=True,style=Style.TONE)[0]}|{e['p'] for e in es}
                err(where,'"%s" has more than one reading (%s): mark the one meant here, e.g. %s{%s}'%(w,'/'.join(sorted(rs)),w,es[0]['p']))
            e=es[0]
        out.append(dict(w=w,p=e['p'],k=e['k'],l=e['l'],en=e['en'],kind=kind))
    return out

def rules(ts):
    """tone changes of 一 and 不, and 个 read ge, as in the app's sentences"""
    ws=[t['w'] for t in ts]
    for k,t in enumerate(ts):
        nxt=ts[k+1] if k+1<len(ts) else None;prv=ts[k-1] if k else None
        ntone=tone(nxt['p'].split(' ')[0]) if nxt and nxt['kind']!='pun' else None
        if t['w']=='个' and prv and (prv['kind']=='num' or prv['w'] in ('这','那','哪','几','两')):t['p']='ge'
        if t['w']=='不':
            if prv and nxt and prv['w']==nxt['w']:t['p']='bu'
            elif nxt and nxt['w']=='个':t['p']='bú'
            elif ntone==4:t['p']='bú'
            else:t['p']='bù'
        if t['w']=='一':
            if not nxt or nxt['kind']=='pun' or (prv and prv['w'] in ('第','星期')):t['p']='yī'
            elif nxt['w']=='个' or ntone==4:t['p']='yí'
            elif ntone in (1,2,3):t['p']='yì'
            else:err('rules','一 before "%s": no rule'%nxt['w'])
    return ts

def tok(t):
    """a word in reading.json: [zh, pinyin shown, lesson of the word (0: not a course word), key, gloss]; trailing blanks dropped.
    The key is left out when it is 'w:' + zh + '|' + pinyin (the app builds it), the gloss is only for names, numbers and 你们 etc."""
    k=t['k'] if t['k']!='w:%s|%s'%(t['w'],t['p']) else ''
    a=[t['w'],t['p'],t['l'],k,t['en'] if t['kind'] in ('name','num','comp') else '']
    while a[-1]=='' :a.pop()
    return a

def check_name(n,p,where):
    got=' '.join(x[0] for x in pinyin(n,style=Style.TONE)).lower().replace(' ','')
    want=p.lower().replace(' ','')
    if got!=want:err(where,'name %s: given %s, pypinyin reads %s'%(n,p,got))

def chars_ok(s,where):
    if FONT is None:return
    # simplified: in the font; traditional: in the font, or a traditional form the app's own word data shows already (綫)
    miss=[c for c in s if '\u3400'<=c<='\u9fff' and c not in FONT]+[c for c in trad(s) if '\u3400'<=c<='\u9fff' and c not in FONT and c not in DATA_TRAD]
    if miss:err(where,'not in the font fonts/ziyoukai.woff2: '+''.join(sorted(set(miss))))

# ---------- read texts.txt
texts=[];T=None
for n,raw in enumerate(open(os.path.join(root,'reading','texts.txt'),encoding='utf8'),1):
    line=raw.rstrip('\n')
    if not line.strip() or line.startswith('#'):continue
    if line.startswith('=== '):T=dict(id=line[4:].strip(),lines=[],q=[],names={},grammar=[],src=n);texts.append(T);continue
    m=re.match(r'^(title|kind|grammar|names): (.*)$',line)
    if m:
        k,v=m.groups()
        if k=='names':T['names']=dict(x.strip().split('=') for x in v.split(';'))
        elif k=='grammar':T['grammar']=[x.strip() for x in v.split(' | ')]
        else:T[k]=v.strip()
        continue
    if line.startswith('? '):T['q'].append(([x.strip() for x in line[2:].split(' | ')],n));continue
    sp=None
    if line.startswith('@'):sp,line=line[1:].split(' ',1)
    zh,en=[x.strip() for x in line.split(' | ')]
    T['lines'].append(dict(sp=sp,zh=zh,en=en,n=n))

out={};plain={}
for T in texts:
    tid=T['id'];lesson=int(re.match(r'\d+',tid).group(0));W='texts.txt:%d (%s)'%(T['src'],tid)
    for k in ('title','kind'):
        if not T.get(k):err(W,'no '+k)
    if T.get('kind') not in ('dialogue','diary','letter','email'):err(W,'kind '+str(T.get('kind')))
    for g in T['grammar']:
        if g not in GT:err(W,'grammar point not in GRAMMAR_CIN1: '+g)
        elif GT[g]>lesson:err(W,'grammar point of Lesson %d: %s'%(GT[g],g))
    if not T['grammar']:err(W,'no grammar points')
    for nm,p in T['names'].items():check_name(nm,p,W);chars_ok(nm,W)
    lines=[]
    for L in T['lines']:
        w='texts.txt:%d (%s)'%(L['n'],tid)
        ts=rules(segment(L['zh'],lesson,T['names'],w))
        spk=None
        if L['sp']:
            st=segment(L['sp'],lesson,T['names'],w+' speaker')
            spk=[L['sp'],' '.join(t['p'] for t in st)]
        plainzh=re.sub(r'\{[^}]*\}','',L['zh']).replace(' ','')
        chars_ok(plainzh,w)
        if not re.search(r'[。？！：”]$',plainzh) and T['kind']=='dialogue':err(w,'a line of a dialogue ends without 。？！')
        if re.search(r'[,.?!:;]',plainzh):err(w,'Latin punctuation in Chinese: '+plainzh)
        if not L['en']:err(w,'no translation')
        lines.append(dict(sp=spk,w=[tok(t) for t in ts],en=L['en'],zh=plainzh))
    speakers=[l['sp'][0] for l in lines if l['sp']]
    if T['kind']=='dialogue':
        if len(set(speakers))<2:err(W,'a dialogue needs two speakers')
        if len(lines)<6 or len(lines)>12:err(W,'%d lines (6–12)'%len(lines))
    # questions
    qs=[]
    if not 3<=len(T['q'])<=4:err(W,'%d questions (3–4)'%len(T['q']))
    for parts,n in T['q']:
        w='texts.txt:%d (%s)'%(n,tid)
        if parts[0]=='gap':
            sent,opts=parts[1],parts[2:]
            if sent.count('＿')<1:err(w,'no ＿ in the gap sentence');continue
            if len(opts)<3 or len(set(opts))!=len(opts):err(w,'gap options: '+' '.join(opts))
            full=lambda o:sent.replace('＿',o)
            hit=None
            for li,l in enumerate(lines):
                if full(opts[0]) in l['zh']:hit=(li,l)
            if not hit:err(w,'the answer put into the gap is not in the text: '+full(opts[0]));continue
            for o in opts[1:]:
                if any(full(o) in l['zh'] for l in lines):err(w,'a wrong option is in the text too: '+full(o))
                for c in o:
                    pass
                segment(o,lesson,{**SURNAMES,**T['names']},w+' option',strict=False)   # options are shown without pinyin
                chars_ok(o,w)
            # the gap as words of that line: the sentence must start and end at word boundaries, the gap must be whole words
            li,l=hit;zs=[x[0] for x in l['w']];joined=''.join(zs)
            if joined!=l['zh']:continue   # the line has a problem of its own (reported above)
            a=joined.index(full(opts[0]))
            pos=[0]
            for z in zs:pos.append(pos[-1]+len(z))
            pre=sent.index('＿');gaps=[];ok=a in pos and a+len(full(opts[0])) in pos
            # every ＿ is the answer: positions of each
            cut=a;bits=sent.split('＿');ranges=[]
            for bi,b in enumerate(bits[:-1]):
                cut+=len(b);ranges.append((cut,cut+len(opts[0])));cut+=len(opts[0])
            for s0,s1 in ranges:
                if s0 not in pos or s1 not in pos:ok=False
            if not ok:err(w,'the gap or the sentence does not fall on word boundaries');continue
            i0=pos.index(a);i1=pos.index(a+len(full(opts[0])))
            g=[[pos.index(s0)-i0,pos.index(s1)-i0] for s0,s1 in ranges]
            qs.append(dict(t='gap',w=l['w'][i0:i1],g=g,o=opts))
        else:
            if len(parts)<4 or len(set(parts[1:]))!=len(parts)-1:err(w,'a question needs 3 different options')
            if not parts[0].endswith('?'):err(w,'a question ends with ?')
            qs.append(dict(t='mc',q=parts[0],o=parts[1:]))
    nch=sum(len(re.findall(r'[一-鿿]',l['zh'])) for l in lines)
    rec=dict(id=tid,l=str(lesson),title=T['title'],kind=T['kind'],grammar=T['grammar'],min=max(2,round(nch/45+len(qs)*.5)),
             lines=[dict(sp=l['sp'],w=l['w'],en=l['en']) for l in lines],q=qs)
    out.setdefault(str(lesson),[]).append(rec);plain[tid]=lines
# every lesson 1–10 has two texts, ids a and b
for L in LESSONS:
    ids=[t['id'] for t in out.get(L,[])]
    if ids!=[L+'a',L+'b']:err('texts.txt','Lesson %s: texts %s (want %sa, %sb)'%(L,ids,L,L))

if '--print' in sys.argv:
    for L in LESSONS:
        for t in out.get(L,[]):
            print('\n=== %s  %s  (%s, ~%d min)'%(t['id'],t['title'],t['kind'],t['min']))
            for l in t['lines']:
                print(('%s: '%l['sp'][0] if l['sp'] else '')+' '.join(w[0] for w in l['w']))
                print('    '+' '.join(w[1] for w in l['w']))
                print('    '+l['en'])
            for q in t['q']:print('  ? '+(q['q'] if q['t']=='mc' else ' '.join(w[0] for w in q['w'])+'  gap '+str(q['g']))+'  ['+' / '.join(q['o'])+']')
for e in errs:print(e)
json.dump(dict(v=1,texts=out),open(os.path.join(root,'reading.json'),'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
n=sum(len(v) for v in out.values())
print(n,'texts,',sum(len(t['lines']) for v in out.values() for t in v),'lines,',sum(len(t['q']) for v in out.values() for t in v),'questions;',len(errs),'problems')
sys.exit(1 if errs else 0)
