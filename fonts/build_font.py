# Builds fonts/ziyoukai.woff2: every Chinese character the app uses on startup (and the radical forms of the Radicals
# screen, fonts/radical-forms.txt, written by radicals/build.py), drawn from the same stroke data as the
# stroke-order animations (strokes.json, plus hanzi-writer-data for characters not in it), strokes merged into one outline.
# It also builds fonts/ziyoukai-hsk<N>.woff2 for every pack that is loaded only when chosen (packs/hsk<N>.js, HSK 2 and up):
# the characters of that pack that the main font does not have. js/packs.js adds it in front of the main font.
# Needs: pip install fonttools skia-pathops brotli ; npm pack hanzi-writer-data and unpack it.
# Run:   python3 fonts/build_font.py <unpacked hanzi-writer-data/package dir> [file with extra characters, e.g. traditional forms]
# Glyph data: Make Me a Hanzi / hanzi-writer-data, derived from Arphic PL fonts (Arphic Public License, see ARPHICPL.TXT).
import json,os,sys,glob,re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
import pathops
repo=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
d=json.load(open(repo+'/strokes.json'))
han=lambda s:sorted(set(c for c in s if '㐀'<=c<='鿿' or '⺀'<=c<='⻿'))   # (CJK Radicals Supplement too: the radical forms, e.g. ⺮)
read=lambda f:open(f,encoding='utf8').read()
def strokes(c,own={}):
    if c in d:return d[c]['strokes']
    if c in own:return own[c]['strokes']
    f=os.path.join(sys.argv[1],'%s.json')%c
    if os.path.exists(f):return json.load(open(f))['strokes']
def build(chars,out,own={}):
    glyphs={'.notdef':None};cmap={};order=['.notdef'];miss=[]
    for c in chars:
        st=strokes(c,own)
        if not st:miss.append(c);continue
        paths=[]
        for sd in st:
            p=pathops.Path();parse_path(sd,p.getPen());paths.append(p)
        u=pathops.Path()
        pathops.union(paths,u.getPen())
        # centre every character in its square: move the outline so its bounding box centre is at (512, 400),
        # the middle of the em box (ascent 912, descent -112)
        bp=BoundsPen(None);u.draw(bp);x0,y0,x1,y1=bp.bounds
        dx,dy=round(512-(x0+x1)/2),round(400-(y0+y1)/2)
        pen=TTGlyphPen(None);u.draw(TransformPen(Cu2QuPen(pen,max_err=1.0,reverse_direction=True),(1,0,0,1,dx,dy)))
        n='uni%04X'%ord(c);glyphs[n]=pen.glyph();cmap[ord(c)]=n;order.append(n)
    glyphs['.notdef']=TTGlyphPen(None).glyph()
    fb=FontBuilder(1024,isTTF=True)
    fb.setupGlyphOrder(order);fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
    fb.setupHorizontalMetrics({n:(1024,0) for n in order})
    # left side bearing must equal each glyph's xMin, or browsers shift the glyph left
    fb.font['glyf'].glyphOrder=order
    for n in order:
        gl=fb.font['glyf'][n];gl.recalcBounds(fb.font['glyf'])
        fb.font['hmtx'][n]=(1024,getattr(gl,'xMin',0) if gl.numberOfContours else 0)
    fb.setupHorizontalHeader(ascent=912,descent=-112)
    fb.setupNameTable({'familyName':'ZiYou Kai','styleName':'Regular','copyright':'Glyphs from Make Me a Hanzi / hanzi-writer-data, derived from Arphic PL fonts, Arphic Public License'})
    fb.setupOS2(sTypoAscender=912,sTypoDescender=-112,sTypoLineGap=0,usWinAscent=912,usWinDescent=112,fsSelection=0x80)
    fb.setupPost()
    fb.font.flavor='woff2'
    fb.save(out)
    print(os.path.relpath(out,repo)+':',len(order)-1,'glyphs; missing',''.join(miss),os.path.getsize(out),'bytes')
    return set(chr(k) for k in cmap)
s=read(repo+'/index.html')+''.join(read(f) for f in sorted(glob.glob(repo+'/js/*.js')))+read(repo+'/grammar-practice.json')+read(repo+'/fonts/radical-forms.txt')+(read(sys.argv[2]) if len(sys.argv)>2 else '')
main=build(han(s),repo+'/fonts/ziyoukai.woff2')
for f in sorted(glob.glob(repo+'/packs/hsk*.js')):
    n=re.search(r'(hsk\d+)\.js$',f).group(1);P=repo+'/packs/'+n
    text=read(f)+''.join(read(x) for x in glob.glob(P+'-*.json') if not x.endswith('-strokes.json'))
    own=json.load(open(P+'-strokes.json',encoding='utf8')) if os.path.exists(P+'-strokes.json') else {}
    # the traditional forms too: the pack's t2 map (traditional script setting)
    build([c for c in han(text) if c not in main],repo+f'/fonts/ziyoukai-{n}.woff2',own)
