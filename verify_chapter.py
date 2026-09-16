# -*- coding: utf-8 -*-
"""Verification sweep for one Sejarah chapter.
Usage: python3 verify_chapter.py <chapter index 0-9> [module txt] [--file <content json>]

--file defaults to the Form 5 content file; pass
  --file frontend/src/content/sejarah-t4.json
to verify Form 4.
"""
import json, re, os, sys, unicodedata

argv = [a for a in sys.argv[1:] if a != '--file']
FILE = 'frontend/src/content/sejarah.json'
if '--file' in sys.argv:
    FILE = sys.argv[sys.argv.index('--file') + 1]
    argv = [a for a in argv if a != FILE]

IDX = int(argv[0])
MOD = argv[1] if len(argv) > 1 else None

d = json.load(open(FILE, encoding='utf-8'))
ch = d['chapters'][IDX]
print(f"== Bab {ch['id']}: {ch['title']} ==")
print(f"   topics {len(ch['topics'])} | kp {len(ch['keyPoints'])} | timeline {len(ch['timeline'])} "
      f"| soalan {len(ch['questions'])} | flashcards {len(ch['flashcards'])}")

ok = True

# 1. markdown leaking into plain-text fields
bad = []
for k in ch['keyPoints']:
    if re.search(r'(\*\*|\]\(|^#|^[-*] |^> )', k): bad.append(('kp', k[:60]))
for t in ch['timeline']:
    if re.search(r'(\*\*|\]\(|^#|^> )', t['event']): bad.append(('tl', t['event'][:60]))
for f in ch['flashcards']:
    for kk in ('front', 'back'):
        if '**' in f[kk]: bad.append(('fc', f[kk][:60]))
print(f"   markdown leaks in plain-text fields: {len(bad)}")
for b in bad[:6]: print('      ', b); ok = False

# 2. images resolve
missing = []
for t in ch['topics']:
    for m in re.finditer(r'!\[[^\]]*\]\((/images/[^)\s"]+)', t['notes']):
        p = 'frontend/public' + m.group(1)
        if not os.path.exists(p): missing.append(p)
n_img = sum(len(re.findall(r'!\[', t['notes'])) for t in ch['topics'])
print(f"   images referenced: {n_img} | missing: {missing or 'none'}")
if missing: ok = False

# 3. timeline chronological
MON = {'januari':1,'februari':2,'mac':3,'april':4,'mei':5,'jun':6,'julai':7,'ogos':8,
       'september':9,'oktober':10,'november':11,'disember':12}
def key(yr):
    m = re.search(r'(\d{4})', yr)
    if not m: return (9999, 0)
    mo = 0
    for name, n in MON.items():
        if name in yr.lower(): mo = n; break
    return (int(m.group(1)), mo)
prev, ooo = None, 0
for it in ch['timeline']:
    k = key(it['year'])
    if prev is not None and k < prev:
        ooo += 1; print(f"      OUT OF ORDER: {it['year']}")
    prev = k
print(f"   timeline out-of-order: {ooo}")
if ooo: ok = False

# 4. topics all non-empty and have a heading
for t in ch['topics']:
    if not t['notes'].strip():
        print(f"      EMPTY TOPIC {t['id']}"); ok = False
print(f"   topics with content: {sum(1 for t in ch['topics'] if t['notes'].strip())}/{len(ch['topics'])}")

# 5. module coverage (optional)
if MOD and os.path.exists(MOD):
    lines = open(MOD, encoding='utf-8').read().split('\n')
    # drop the front matter (panel pembina / penasihat credits) that precedes the
    # first "TINGKATAN 4" / "TINGKATAN 5" heading — it is not chapter content
    for i, L in enumerate(lines):
        if re.match(r'^\s*TINGKATAN [45]\s*$', L):
            lines = lines[i:]
            break
    keep = []
    for L in lines:
        if re.match(r'^@{3,}', L): continue
        if re.match(r'^\s*\d{1,3}\s*$', L): continue
        if re.match(r'^\s*(TINGKATAN [45]|BAB \d+.*)\s*$', L): continue
        keep.append(L)
    mod = '\n'.join(keep)
    notes = '\n'.join(t['notes'] for t in ch['topics'])
    def norm(s):
        s = unicodedata.normalize('NFKC', s)
        for a,b in [('’',"'"),('‘',"'"),('“','"'),('”','"'),('–','-'),('—','-')]: s = s.replace(a,b)
        s = re.sub(r'!\[[^\]]*\]\([^)]*\)',' ',s); s = re.sub(r'\*\*','',s)
        s = re.sub(r'^#+\s*','',s,flags=re.M); s = re.sub(r'^>\s*','',s,flags=re.M)
        s = re.sub(r'^[-*]\s+','',s,flags=re.M); s = re.sub(r'\s+',' ',s)
        s = re.sub(r'\s*([()/,])\s*', r'\1', s); s = s.replace('-','')
        return s.strip().lower()
    mn, nn = norm(mod), norm(notes)
    def sents(t):
        out=[]
        for s in re.split(r'(?<=[.?!])\s+', re.sub(r'\s+',' ',t)):
            s = s.strip(' .')
            if not s: continue
            if out and re.match(r'^[a-z]\.\s', s): out[-1] += ' '+s
            else: out.append(s)
        return out
    Q = re.compile(r'^\d*\s*\.?\s*(jelaskan|terangkan|nyatakan|huraikan|mengapakah|berdasarkan|pada pendapat|senaraikan|bagaimanakah|apakah|buktikan|galurkan|namakan|rasionalkan)')
    ms = [s for s in sents(mn) if len(s) > 25]
    miss = [s for s in ms if s not in nn]
    art = [s for s in miss if Q.match(s)]
    real = [s for s in miss if s not in art]
    print(f"   module coverage {len(ms)-len(miss)}/{len(ms)} ({(len(ms)-len(miss))/len(ms):.0%}) "
          f"| question-stem artifacts {len(art)} | substantive misses {len(real)}")
    for s in real: print('      -', s[:150])

print('   RESULT:', 'PASS' if ok else 'CHECK ABOVE')
