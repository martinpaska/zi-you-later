#!/usr/bin/env python3
# Builds radicals.json: the radical (部首) of every character of every course, for the Radicals screen (js/radicals.js).
#
# The radical of a character is its Unicode Unihan kRSUnicode value (radical number, ' = the simplified form of the
# radical, then the remaining strokes), the first value when there are several. Radical numbers are the 214 Kangxi
# radicals; their Kangxi and simplified forms come from Unicode's CJKRadicals.txt, their pinyin from Unihan kMandarin,
# and the other forms, the English meanings and the notes from radicals/kangxi.txt (written for this app).
# Unicode data: Unicode License v3, https://www.unicode.org/license.txt
#
# Usage:
#   python3 radicals/build.py UCD HANZI_WRITER_DATA
# UCD is either a folder with the Unicode text files (Unihan_IRGSources.txt, Unihan_Readings.txt and CJKRadicals.txt,
# from https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip and .../ucd/CJKRadicals.txt), or the unpacked npm
# package ucd-full@17.0.0 (the same files as JSON): npm pack ucd-full@17.0.0 && tar xzf ucd-full-17.0.0.tgz, then
# pass package/.
# HANZI_WRITER_DATA is the unpacked hanzi-writer-data@2.0.1 package/ folder (npm pack hanzi-writer-data@2.0.1): it also
# adds "radStrokes" (which strokes form the radical, from Make Me a Hanzi) to strokes.json and packs/hsk<N>-strokes.json,
# so the Radicals screen can draw the radical in the accent colour.
import json,os,re,sys,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv)<3:sys.exit('usage: python3 radicals/build.py UCD HANZI_WRITER_DATA')
UCD,HWD=sys.argv[1],sys.argv[2]
def hwd(c):
    f=os.path.join(HWD,c+'.json');return json.load(open(f,encoding='utf8')) if os.path.exists(f) else None

def unihan(name,fields):
    """{char: {field: value}} for the given Unihan fields, from the .txt file or the ucd-full .json file"""
    out={};t=os.path.join(UCD,name+'.txt');j=os.path.join(UCD,name+'.json')
    if os.path.exists(t):
        for ln in open(t,encoding='utf8'):
            if ln.startswith('#') or not ln.strip():continue
            cp,f,v=ln.rstrip('\n').split('\t',2)
            if f in fields:out.setdefault(chr(int(cp[2:],16)),{})[f]=v
    elif os.path.exists(j):
        for r in json.load(open(j,encoding='utf8'))[name]:
            v={f:r[f] for f in fields if f in r}
            if v:out[chr(int(r['codepoint'][2:],16))]=v
    else:sys.exit(f'{name}.txt or {name}.json not found in {UCD}')
    return out
def cjk_radicals():
    """[(radical number as in kRSUnicode, e.g. "149'", unified ideograph)]"""
    t=os.path.join(UCD,'CJKRadicals.txt');j=os.path.join(UCD,'CJKRadicals.json')
    if os.path.exists(t):
        rows=[]
        for ln in open(t,encoding='utf8'):
            ln=ln.split('#')[0].strip()
            if ln:n,_,u=[x.strip() for x in ln.split(';')];rows.append((n,chr(int(u,16))))
        return rows
    if os.path.exists(j):return [(r['radical'],chr(int(r['unified'],16))) for r in json.load(open(j,encoding='utf8'))['CJKRadicals']]
    sys.exit(f'CJKRadicals.txt or CJKRadicals.json not found in {UCD}')

# the characters of every course: Chinese 1 (js/data-cin1.js), HSK 1 (js/data-hsk1.js), HSK 2 and up (packs/hsk<N>.js);
# rows are [lesson, traditional, simplified, pinyin, tone, syllable, meaning]
def course(f,var):
    s=open(f,encoding='utf8').read();m=re.search(r'^'+re.escape(var)+r'=(\{.*\});\s*$',s,re.M)
    if not m:sys.exit(f'{f}: no line "{var}=…;"')
    return json.loads(m.group(1))['ch']
COURSES={'cin1':course(os.path.join(R,'js','data-cin1.js'),'const DATA_CIN1'),'hsk1':course(os.path.join(R,'js','data-hsk1.js'),'const HSK1')}
for f in sorted(glob.glob(os.path.join(R,'packs','hsk*.js'))):
    n=re.search(r'(hsk\d+)\.js$',f).group(1);COURSES[n]=course(f,'PACK_DATA.'+n)
chars=sorted({c for rows in COURSES.values() for r in rows for c in r[1]+r[2] if '㐀'<=c<='鿿'})

RS=unihan('Unihan_IRGSources',{'kRSUnicode'});RD=unihan('Unihan_Readings',{'kMandarin'})
# Kangxi radical strokes: radicals are numbered in stroke order
SPANS=[(1,1),(7,2),(30,3),(61,4),(95,5),(118,6),(147,7),(167,8),(176,9),(185,10),(195,11),(201,12),(205,13),(209,14),(211,15),(212,16),(214,17)]
strokes_of=lambda n:[s for a,s in SPANS if n>=a][-1]
form,simp={},{}
for n,u in cjk_radicals():
    if n.endswith("''"):continue      # the non-Chinese (Japanese) simplified forms
    if n.endswith("'"):simp[int(n[:-1])]=u
    else:form[int(n)]=u
TABLE={}
for ln in open(os.path.join(R,'radicals','kangxi.txt'),encoding='utf8'):
    if ln.startswith('#') or not ln.strip():continue
    n,other,py,en,note=ln.rstrip('\n').split('|');TABLE[int(n)]=(other.split(),py,en,note)
if sorted(TABLE)!=list(range(1,215)):sys.exit('radicals/kangxi.txt must list the radicals 1–214 once each')

errs=[];ch={};used=set()
for c in chars:
    v=RS.get(c,{}).get('kRSUnicode')
    if not v:errs.append(f'no kRSUnicode for {c}');continue
    first=v.split()[0];m=re.fullmatch(r"(\d+)('*)\.(-?\d+)",first)
    if not m:errs.append(f'{c}: unexpected kRSUnicode {v}');continue
    ch[c]=first;used.add(int(m.group(1)))
rad={}
for n in sorted(used):
    other,py,en,note=TABLE[n];f=form[n];s=simp.get(n)
    vs=[x for x in ([s] if s and s!=f else [])+other if x!=f]
    vs=list(dict.fromkeys(vs))
    py=py or RD.get(f,{}).get('kMandarin','').split()[0]
    if not py or not en or not note:errs.append(f'radical {n} {f}: pinyin, meaning or note missing')
    # [Kangxi form, simplified form or "", other forms, pinyin, meaning, strokes, what it signals]
    rad[str(n)]=[f,s if s and s!=f else '',' '.join(vs),py,en,strokes_of(n),note]
for e in errs:print('!',e)
if errs:sys.exit(1)

# "radStrokes" (which strokes form the radical, from Make Me a Hanzi) in strokes.json and packs/hsk<N>-strokes.json, so
# the radical can be drawn in its own colour; only where the strokes are exactly those of hanzi-writer-data
S={}
for f in [os.path.join(R,'strokes.json')]+sorted(glob.glob(os.path.join(R,'packs','hsk*-strokes.json'))):
    D=json.load(open(f,encoding='utf8'));add=0;size=os.path.getsize(f)
    for c,v in D.items():
        d=hwd(c)
        if d and d['strokes']==v['strokes'] and d.get('radStrokes') and v.get('radStrokes')!=d['radStrokes']:v['radStrokes']=d['radStrokes'];add+=1
    if add:open(f,'w',encoding='utf8').write(json.dumps(D,ensure_ascii=False,separators=(',',':')))
    print(f'{os.path.relpath(f,R)}: radStrokes added to {add} characters, {size} → {os.path.getsize(f)} bytes')
    for c,v in D.items():S.setdefault(c,v)
# Make Me a Hanzi picks its radical on its own: where its radical strokes are not as many as the strokes of one of the
# forms of the Unihan radical (e.g. 视: 見 there, 示 in Unihan), the character is not coloured ("nc")
def nstrokes(c):
    d=S.get(c) or hwd(c);return len(d['strokes']) if d else None
nc=[]
for c,v in ch.items():
    r=rad[re.match(r'\d+',v).group(0)];fs=[r[0]]+([r[1]] if r[1] else [])+r[2].split()
    d=S.get(c)
    if d and d.get('radStrokes') and c not in fs and len(d['radStrokes']) not in {nstrokes(f) for f in fs}:nc.append(c)

out={'src':'Unicode Unihan 17.0 kRSUnicode','r':rad,'c':ch,'nc':''.join(nc)}
p=os.path.join(R,'radicals.json')
open(p,'w',encoding='utf8').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(f'radicals.json: {len(ch)} characters, {len(rad)} radicals, {len(nc)} not coloured ({"".join(nc)}), {os.path.getsize(p)} bytes')

# the radical forms the screen shows go into the main font (fonts/build_font.py reads this file), so they are drawn
# in ZiYou Kai like every other character; rebuild the font after a change
forms=''.join(sorted({c for r in rad.values() for c in r[0]+r[1]+r[2].replace(' ','')}))
fp=os.path.join(R,'fonts','radical-forms.txt');old=open(fp,encoding='utf8').read() if os.path.exists(fp) else None
if old!=forms+'\n':open(fp,'w',encoding='utf8').write(forms+'\n');print('fonts/radical-forms.txt changed: run fonts/build_font.py again')
