# Builds ../js/data-gram1.js for the course tile "Gramatika čínštiny 1 – testy": the weekly grammar practice tests of the
# course KSCA002 Gramatika čínštiny I (tests.txt) and new practice sentences on the same grammar (new.txt).
# The sentences are final course content: they are not checked against the vocabulary of a lesson (a few words are from
# outside Integrated Chinese 1/1, e.g. 笨, 桌子, 斤, 包, 些, 捷克, 本, 高, 汉语), and they never feed the Chinese 1 example
# sentences (examples/build.py and DATA_CIN1.st do not read them).
# File format (UTF-8, one sentence per line, fields separated by |):
#   tests.txt:  unit|number|Czech|Chinese words separated by spaces|note (may be empty)
#   new.txt:    unit|Czech|Chinese words separated by spaces
# Pinyin comes from the Chinese 1 vocabulary (js/data-cin1.js, the same helpers as examples/build.py); 不 and 一 get their
# tone changes. Force a reading with 字{pinyin}: 得{děi} (must), 觉{jiào} (a sleep), words from outside the textbook.
# Run: python3 gram1-tests/build.py
import json,os,re,sys
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(os.path.join(root,'examples','build.py'),encoding='utf8').read()
exec(src[:src.index('out=[];errs=[];seen=set()')])   # vocabulary, pinyin and tone-change helpers (only the helpers)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUN.update({'／':'/','——':'—','“':'“','”':'”'})
# the order of the units and the dates of the official tests (with solutions) of autumn 2026; no Test 5: the midterm was in
# its week. The midterm and the end-of-term test are review tests (mid: a badge and their own colour); s: the label in the picker.
UNITS=[('t1','Test 1','24. 9.'),('t2','Test 2','1. 10.'),('t3','Test 3','8. 10.'),('t4','Test 4','15. 10.'),('mid','Midterm','22. 10.'),
       ('t6','Test 6','5. 11.'),('t7','Test 7','12. 11.'),('t8','Test 8','26. 11.'),('t9','Test 9','3. 12.'),('fin','End-of-term test','10. 12.')]
SHORT={'mid':'Midterm','fin':'Final'}
UID={n:i for i,n,_ in UNITS}
# a reading that differs from the Chinese 1 word list on purpose
POLY_OK={('得','děi'),('觉','jiào')}
errs=[]
def words(zh,where):
    ws=re.findall(r'[^\s{]+\{[^}]*\}|\S+',zh);ps=[word_py(x,10,errs,where) for x in ws]
    forced={i:p for i,(x,p) in enumerate(zip(ws,ps)) if '{' in x};ws=[re.sub(r'\{.*\}','',x) for x in ws];ps=sandhi(ws,ps)
    for i,p in forced.items():
        ps[i]=p;w=ws[i]
        if w in py and len(w)>1 and re.sub(r"[ ']",'',py[w])!=re.sub(r"[ ']",'',p):errs.append(f'{where}: "{w}" is {py[w]} in the word list, here {p}')
        if len(w)==1 and w in py and py[w]!=p and (w,p) not in POLY_OK:errs.append(f'{where}: "{w}" is {py[w]} in the word list, here {p}')
    for w,p in zip(ws,ps):
        if '?' in p and w not in PUN:errs.append(f'{where}: no pinyin for "{w}"')
    return ws,ps
st=[]
for f,kind in (('tests.txt','t'),('new.txt','n')):
    for k,line in enumerate(open(os.path.join(root,'gram1-tests',f),encoding='utf8'),1):
        line=line.rstrip('\n');where=f'{f}:{k}'
        if not line.strip() or line.startswith('#'):continue
        p=line.split('|')
        if kind=='t':
            if len(p)!=5:errs.append(f'{where}: needs 5 fields');continue
            u,n,cz,zh,note=p
        else:
            if len(p)!=3:errs.append(f'{where}: needs 3 fields');continue
            u,cz,zh=p;n='';note=''
        if u not in UID:errs.append(f'{where}: unknown unit "{u}"');continue
        ws,ps=words(zh,where)
        st.append([UID[u],kind,n,ws,ps,cz.strip()]+([note.strip()] if note.strip() else []))
nt=sum(1 for s in st if s[1]=='t');nn=len(st)-nt
if (nt,nn)!=(145,123):errs.append(f'{nt} test sentences and {nn} new ones (expected 145 and 123)')
if errs:print('\n'.join(errs));sys.exit(1)
units=[{'id':i,'n':n,'d':d,**({'mid':1,'s':SHORT[i]} if i in SHORT else {})} for i,n,d in UNITS]
head=('/* Gramatika čínštiny 1 – testy: the weekly grammar practice tests of KSCA002 Gramatika čínštiny I ("t") and new practice\n'
      '   sentences on the same grammar ("n"). Built by gram1-tests/build.py, do not edit. Kept apart from DATA_CIN1: the sentences\n'
      '   use a few words from outside the textbook and are not Chinese 1 example sentences.\n'
      '   u: the units in order; st: [unit, kind, number in the test, words, pinyin, Czech, note?] */\n')
js=head+'const GRAM1T='+json.dumps({'u':units,'st':st},ensure_ascii=False,separators=(',',':'))+';\n'
open(os.path.join(root,'js','data-gram1.js'),'w',encoding='utf8').write(js)
if '--print' in sys.argv:
    for s in st:print(s[0],s[1],s[2],' '.join(f'{w}[{p}]' for w,p in zip(s[3],s[4])))
print(f'js/data-gram1.js: {nt} test sentences, {nn} new ones')
