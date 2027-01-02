import io, math, random, re, sys
import os; H=os.path.dirname(os.path.abspath(__file__))+'/'; P=H+'../../'  # Persona 5 : modifier p5.css / p5pop.css, lancer ce script, puis build_ext.py
def uri(s):
    s=re.sub(r'\s+',' ',s).replace('> <','><').strip()
    return 'url("data:image/svg+xml,'+s.replace('"',"'").replace('%','%25').replace('#','%23').replace('<','%3C').replace('>','%3E')+'")'
f=lambda v:('%.1f'%v).rstrip('0').rstrip('.')
def star(R,rot=0,k=.47,cx=0,cy=0,j=0,rng=None):
    p=[]
    for i in range(10):
        r=(R if i%2==0 else R*k)*(1+(rng.uniform(-j,j) if rng else 0)); a=math.radians(-90+rot+i*36)
        p.append(f(cx+r*math.cos(a))+','+f(cy+r*math.sin(a)))
    return ' '.join(p)
def tunnel():
    rng=random.Random(5); cols=['#0a0a0a','#fff','#0a0a0a','#c4c4c4','#0a0a0a','#fff','#0a0a0a','#fff']; o='';R=196
    for i in range(12):
        o+=f"<polygon fill='{cols[i%8]}' points='{star(R,rng.uniform(-3,3),.56,0,0,.02,rng)}'/>"; R*=.80 if i%2 else .865
    return uri(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='-100 -100 200 200'><rect x='-100' y='-100' width='200' height='200' fill='#fff'/>{o}</svg>")
def blot(rng,cx,cy,n,sp,col):
    o=''
    for _ in range(n):
        a=rng.uniform(0,6.28); d=abs(rng.gauss(0,sp)); r=max(.5,rng.expovariate(.55))*(1.4 if d<sp*.4 else .6)
        o+=f"<circle cx='{f(cx+d*math.cos(a))}' cy='{f(cy+d*math.sin(a)*.7)}' r='{f(min(r,7))}'/>"
    return f"<g fill='{col}'>{o}</g>"
def scene():
    r=random.Random(12)
    return uri("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 404 262' preserveAspectRatio='xMaxYMin slice'>"
     "<linearGradient id='g' x1='0' y1='0' x2='.35' y2='1'><stop offset='0' stop-color='#d4000f'/><stop offset='.55' stop-color='#a3000b'/><stop offset='1' stop-color='#5c0006'/></linearGradient>"
     "<rect width='404' height='262' fill='url(#g)'/>"
     "<path fill='#8a0009' d='M0 96 58 70 70 118 126 88 118 150 176 128 150 262 0 262z'/>"
     +blot(r,96,60,34,52,'#6d0007')+blot(r,210,40,26,40,'#ff2a36')+blot(r,60,190,20,46,'#e60012')+
     "<path fill='#0a0a0a' d='M262 0 404 0 404 262 300 262z'/><path fill='#fff' d='M256 0 266 0 306 262 293 262z'/>"
     "<path fill='#c9c9c9' d='M404 176 404 262 300 262z'/></svg>")
# étoile de l'ancien thème : deux contours blancs et un cœur rouge, posée sur du noir
def fstar(cx,cy,R,rot,k=.46):
    return (f"<polygon points='{star(R,rot,k,cx,cy)}' fill='#0a0a0a' stroke='#0a0a0a' stroke-width='{f(R*.34)}'/><polygon points='{star(R,rot,k,cx,cy)}' fill='#0a0a0a' stroke='#fff' stroke-width='{f(R*.13)}'/>"
            f"<polygon points='{star(R*.62,rot,k,cx,cy)}' fill='none' stroke='#fff' stroke-width='{f(R*.1)}'/><polygon points='{star(R*.3,rot,k,cx,cy)}' fill='#e60012'/>")
def fall(T,l):
    return uri(f"<svg xmlns='http://www.w3.org/2000/svg' width='{T}' height='{T}' viewBox='0 0 {T} {T}' stroke-linejoin='round'>{''.join(fstar(*a) for a in l)}</svg>")
def torn(col,seed,w=404,h=16,amp=9,flip=False):
    r=random.Random(seed); x=0; p=[(0,r.uniform(2,amp))]
    while x<w: x+=r.uniform(3,15); p.append((min(x,w),r.uniform(1,amp)))
    d='M0 %d'%h+''.join(f"L{f(a)} {f(b)}" for a,b in p)+f"L{w} {h}z"
    if flip: d='M0 0'+''.join(f"L{f(a)} {f(h-b)}" for a,b in p)+f"L{w} 0z"
    return uri(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 {w} {h}' preserveAspectRatio='none'><path fill='{col}' d='{d}'/></svg>")
def ink():
    r=random.Random(33)
    return uri("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 404 420' preserveAspectRatio='xMidYMid slice'>"
      "<linearGradient id='g' x1='.2' y1='0' x2='.7' y2='1'><stop offset='0' stop-color='#c3000e'/><stop offset='1' stop-color='#6a0007'/></linearGradient><rect width='404' height='420' fill='url(#g)'/>"
      "<path fill='#8d0009' d='M0 40 74 14 96 92 168 60 150 150 60 176 84 240 0 262zM404 210 330 236 352 300 262 330 300 420 404 420z'/>"
      +blot(r,300,90,46,70,'#7c0008')+blot(r,110,320,46,70,'#8d0009')+blot(r,330,330,18,40,'#e0101f')+"</svg>")
STARTHUMB=uri(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'><polygon points='{star(9.4,8,.5)}' fill='#fff' stroke='#000' stroke-width='4.4' stroke-linejoin='round' paint-order='stroke'/></svg>")
STARDOT=uri(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'><polygon points='{star(9.4,8,.5)}' fill='#e60012' stroke='#fff' stroke-width='4.4' stroke-linejoin='round' paint-order='stroke'/></svg>")
CHEV=uri("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M4 8 20 7 12.6 18z' fill='#0a0a0a'/></svg>")
DOTS="radial-gradient(rgba(0,0,0,.5) 1.2px,transparent 1.35px)"

css=io.open(H+'p5.css',encoding='utf-8').read(); pop=io.open(H+'p5pop.css',encoding='utf-8').read()
D=dict(TUNNEL=tunnel(),SCENE=scene(),INK=ink(),TORNW=torn('#fff',4),TORNB=torn('#0a0a0a',9),TORNR=torn('#e60012',21),STARTHUMB=STARTHUMB,STARDOT=STARDOT,CHEV=CHEV,DOTS=DOTS,FALL=fall(176,[(40,40,24,-10),(126,112,31,14),(128,26,14,30),(84,70,7,8),(34,104,11,18),(70,148,9,-14),(150,66,6,-8),(24,150,6,24)]))
# le popup reprend les animations, les variables et les lettres de la fenêtre
kf='\n'.join(l for l in css.split('\n') if l.startswith('@keyframes p5') and 'p5In' not in l and 'p5Fall' not in l); vb=css[css.index(':host(.persona5){'):css.index('/* Fenêtre : dalle')]
pop=pop.replace('@@SHARED@@',(kf+'\n'+vb).replace(':host(.persona5)','html.persona5').rstrip())
for k,v in D.items(): css=css.replace('@@'+k+'@@',v); pop=pop.replace('@@'+k+'@@',v)
assert '@@' not in css+pop
q=io.open(P+'popup.css',encoding='utf-8',newline='').read(); assert '\r' not in q
i=q.index('/* ==========================================================================\n   THÈME PERSONA 5 — POPUP'); assert 'persona5' not in q[:i]
# le bloc Sweet Lace, généré à part, suit celui-ci : il est gardé tel quel
L='/* >>> SWEET LACE'; fin=q.index(L) if L in q else len(q); suite=q[fin:]
rest=q[i:fin].split('\n'); extra=[l for l in rest if l.startswith('html.') and not l.startswith('html.persona5')]; assert not extra,extra[:3]
io.open(P+'popup.css','w',encoding='utf-8',newline='').write(q[:i]+pop.rstrip()+'\n'+(('\n'+suite) if suite else ''))
s=io.open(P+'themes.css',encoding='utf-8',newline='').read()
A='/* ==========================================================================\n   THÈME PERSONA 5'; B='/* ==========================================================================\n   BULLE 1 MOIS & MENU'
s=s.replace('\r\n','\n'); a=s.index(A); b=s.index(B); s=s[:a]+css.rstrip()+'\n\n'+s[b:]
# anciennes règles isolées, désormais dans le bloc
C='/* Persona 5 bulle de pensée bande dessinée Phantom Thieves */\n'
if C in s:
    c=s.index(C); d=s.index('/* ====',c); s=s[:c]+s[d:]
head,tail=s[:a+len(css.rstrip())+2],s[a+len(css.rstrip())+2:]
tail='\n'.join(l for l in tail.split('\n') if not l.startswith(':host(.persona5)'))
io.open(P+'themes.css','w',encoding='utf-8',newline='').write(head+tail)
print(len(css),'car.; restes persona5 hors bloc:',[l[:110] for l in tail.split('\n') if 'persona5' in l][:20])
