"""Thème « Sweet Lace » : dessine les motifs (nœud, dentelle, napperon, festons) puis écrit lace.css et lacepop.css
dans themes.css et popup.css, entre les repères « SWEET LACE ». Lancer : python tools/lace/lacegen.py (depuis extension-source)."""
import io, math, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); S = os.path.dirname(os.path.dirname(D))
def uri(svg):
    svg = re.sub(r'\s+', ' ', svg.strip()).replace('> <', '><').replace('"', "'")
    return 'url("data:image/svg+xml,' + svg.replace('%', '%25').replace('#', '%23').replace('<', '%3C').replace('>', '%3E') + '")'
def svg(w, h, body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'
f = lambda x: ('%.1f' % x).rstrip('0').rstrip('.')

# nœud de ruban
loop = 'M30 17C23 6 9 2 5 7C2 12 2 24 5 28C10 33 23 28 30 21Z'; tail = 'M28 21C24 28 19 33 13 38L20 36.4L23 40C27 34 31 28 32 22Z'
half = (f'<path d="{tail}" fill="#f58fb4"/><path d="{loop}" fill="#ffb7d0"/><path d="M29 18.6C23 12.5 14 9.4 9.5 10.4C13 12.6 14 22.5 9.6 25C15 26 23 23.4 29 20Z" fill="#f491b6" stroke="none"/>'
        '<path d="M8 8.6C12 5.8 20 9 25.5 14" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>')
BOW = svg(64, 42, f'<g stroke="#a94873" stroke-width="1.7" stroke-linejoin="round">{half}<g transform="matrix(-1 0 0 1 64 0)">{half}</g><rect x="26.6" y="12.6" width="10.8" height="12.4" rx="4.2" fill="#ffc9dc"/></g><path d="M29.6 15.6v6M34.2 15.6v6" stroke="#f08db2" stroke-width="1.4" stroke-linecap="round"/>')

# galon de dentelle (tourné vers le bas), tuile 20 x 14
def lace(up, fill='#fff', line='#e58db0', hole='#f7a9c4'):
    g = (f'<path d="M0 0H20V4.6A10 8.4 0 0 1 0 4.6Z" fill="{fill}"/><path d="M0 4.6A10 8.4 0 0 0 20 4.6" fill="none" stroke="{line}" stroke-width="1.1"/>'
         f'<path d="M0 1.6H20" stroke="{line}" stroke-width="1" stroke-dasharray="2.4 1.6"/><circle cx="10" cy="7.6" r="2" fill="{hole}"/><circle cx="4.9" cy="5.4" r="1.1" fill="{hole}"/><circle cx="15.1" cy="5.4" r="1.1" fill="{hole}"/><circle cx="0" cy="4" r="1.2" fill="{hole}"/><circle cx="20" cy="4" r="1.2" fill="{hole}"/>')
    return svg(20, 14, f'<g transform="matrix(1 0 0 -1 0 14)">{g}</g>' if up else g)
# festons de l'auvent : une rayure rose, une blanche, tuile 28 x 9
AWN = svg(28, 9, '<path d="M0 0H14V2A7 6 0 0 1 0 2Z" fill="#ffc6da"/><path d="M14 0H28V2A7 6 0 0 1 14 2Z" fill="#fff8fb"/><path d="M0 2A7 6 0 0 0 14 2A7 6 0 0 0 28 2" fill="none" stroke="#c2648c" stroke-width="1.2"/>')
# disque-napperon
def doily():
    n, o = 26, []
    for k in range(n):
        a = 2 * math.pi * k / n; x, y = 110 + 98 * math.cos(a), 110 + 98 * math.sin(a)
        o.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="11"/>')
    petals = ''.join(o); holes = ''.join(f'<circle cx="{f(110 + 99.5 * math.cos(2 * math.pi * k / n))}" cy="{f(110 + 99.5 * math.sin(2 * math.pi * k / n))}" r="4"/>' for k in range(n))
    small = ''.join(f'<circle cx="{f(110 + 90 * math.cos(2 * math.pi * (k + .5) / n))}" cy="{f(110 + 90 * math.sin(2 * math.pi * (k + .5) / n))}" r="2.3"/>' for k in range(n))
    hearts = ''.join(f'<path transform="rotate({k * 45} 110 110) translate(110 45)" d="M0 5.4C-6.6 1.2 -5.4 -4.2 -2.4 -4.2C-1 -4.2 -.3 -3.4 0 -2.5C.3 -3.4 1 -4.2 2.4 -4.2C5.4 -4.2 6.6 1.2 0 5.4Z"/>' for k in range(8))
    grooves = ''.join(f'<circle cx="110" cy="110" r="{r}"/>' for r in (81, 77.5, 74, 70.5, 57, 53.5, 50, 46.5))
    return svg(220, 220, f'<g fill="#fff" stroke="#e08aae" stroke-width="1.6">{petals}</g><circle cx="110" cy="110" r="97" fill="#fff"/><g fill="#f9aecb">{holes}{small}</g><circle cx="110" cy="110" r="85" fill="#ffa9c8" stroke="#c2648c" stroke-width="1.6"/><g fill="none" stroke="#e8739f" stroke-width=".9" opacity=".75">{grooves}</g><g fill="#fff" opacity=".92">{hearts}</g>')
# reflet du disque : il reste en place pendant que le napperon tourne
SHEEN = svg(220, 220, '<path d="M110 110L62 40A85 85 0 0 1 110 25ZM110 110L158 180A85 85 0 0 1 110 195Z" fill="#fff" opacity=".28"/>')
HEART = svg(16, 15, '<path d="M8 13.6C.6 8.9 1.2 2 4.9 2C6.6 2 7.6 3.1 8 4.2C8.4 3.1 9.4 2 11.1 2C14.8 2 15.4 8.9 8 13.6Z" fill="#ff8fb6" stroke="#a94873" stroke-width="1.2" stroke-linejoin="round"/>')
CHEV = svg(24, 24, '<path d="m6 9.5 6 6 6-6" fill="none" stroke="#7a2f52" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>')
VARS = f"""  --bow:{uri(BOW)};
  --trim:{uri(lace(False))};
  --trimu:{uri(lace(True))};
  --awn:{uri(AWN)};
  --doily:{uri(doily())};
  --sheen:{uri(SHEEN)};
  --heart:{uri(HEART)};
  --chev:{uri(CHEV)};
  --ging:linear-gradient(90deg,rgba(245,140,178,.46) 50%,transparent 50%),linear-gradient(rgba(245,140,178,.46) 50%,transparent 50%);
  --dots:radial-gradient(circle at 25% 25%,#fff 0 1.7px,transparent 2.2px),radial-gradient(circle at 75% 75%,#fff 0 1.7px,transparent 2.2px);"""
A, B = '/* >>> SWEET LACE (généré par tools/lace/lacegen.py) >>> */\n', '/* <<< SWEET LACE <<< */\n'
for css, dst in (('lace.css', 'themes.css'), ('lacepop.css', 'popup.css')):
    p = os.path.join(S, dst); s = io.open(p, encoding='utf-8').read(); c = io.open(os.path.join(D, css), encoding='utf-8').read().replace('/*@VARS@*/', VARS)
    if A in s: s = s[:s.index(A)] + s[s.index(B) + len(B):]
    s = s.rstrip('\n') + '\n\n' + A + c.rstrip('\n') + '\n' + B
    io.open(p, 'w', encoding='utf-8', newline='\n').write(s); print(dst, len(c) // 1024, 'Ko')
