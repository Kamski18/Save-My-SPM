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

CONTENT_DIR = os.path.dirname(os.path.abspath(FILE))


def topic_notes(t):
    """Topic body: the inline `notes` string, or the file named by `notesFile`."""
    if t.get('notesFile'):
        with open(os.path.join(CONTENT_DIR, 'notes', t['notesFile']), encoding='utf-8') as f:
            return f.read()
    return t.get('notes', '')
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
    for m in re.finditer(r'!\[[^\]]*\]\((/images/[^)\s"]+)', topic_notes(t)):
        p = 'frontend/public' + m.group(1)
        if not os.path.exists(p): missing.append(p)
n_img = sum(len(re.findall(r'!\[', topic_notes(t))) for t in ch['topics'])
print(f"   images referenced: {n_img} | missing: {missing or 'none'}")
if missing: ok = False

# 3. timeline chronological
MON = {'januari':1,'februari':2,'mac':3,'april':4,'mei':5,'jun':6,'julai':7,'ogos':8,
       'september':9,'oktober':10,'november':11,'disember':12}
ORD = {'pertama':1,'kedua':2,'ketiga':3,'keempat':4,'kelima':5,'keenam':6,'ketujuh':7,
       'kelapan':8,'kesembilan':9,'kesepuluh':10,'kesebelas':11,'kedua belas':12}
def key(yr):
    """Chronological sort key, or None when the entry is an era phrase we cannot date.

    Century labels are understood in both forms ("Abad ke-15" and "Abad Ketujuh") and
    BC entries are negated, so "1000 SM" sorts before everything. Entries we cannot
    date are returned as None and skipped rather than guessed at -- guessing made
    "Selepas Peran Dunia Pertama" sort as if it were the year 9999, which produced a
    bogus out-of-order warning on a correctly ordered timeline.
    """
    s = yr.lower().strip()
    m = re.search(r'abad\s+ke-?\s*(\d{1,2})', s)
    if m: return (int(m.group(1)) - 1) * 100, 0, 0      # "Abad ke-15" -> 1400
    m = re.search(r'abad\s+(kedua belas|' + '|'.join(ORD) + r')', s)
    if m: return (ORD[m.group(1)] - 1) * 100, 0, 0      # "Abad Ketujuh" -> 600
    m = re.search(r'(\d{4})', s)
    if not m: return None                               # era phrase, not a date
    y = int(m.group(1))
    if re.search(r'\bsm\b', s): y = -y                  # "1000 SM" -> -1000
    # A span ("1971-1975", i.e. Rancangan Malaysia Kedua) sorts at the END of its
    # starting year: it is listed after that year's dated events and before the next
    # year. Treating it as 1 January flagged two correctly ordered timelines.
    if re.search(r'\d{4}\s*[-–]\s*\d{4}', s): return (y, 12, 32)
    mo = 0
    for name, n in MON.items():
        if name in s: mo = n; break
    if mo == 0: return (y, 0, 0)                        # bare year -> ahead of that year's dates
    dm = re.match(r'\s*(\d{1,2})\b', s)
    return (y, mo, int(dm.group(1)) if dm else 0)
prev, ooo, undated = None, 0, []
for it in ch['timeline']:
    k = key(it['year'])
    if k is None: undated.append(it['year']); continue
    if prev is not None and k < prev:
        ooo += 1; print(f"      OUT OF ORDER: {it['year']}")
    prev = k
print(f"   timeline out-of-order: {ooo}"
      + (f" | undated era phrases skipped (check by hand): {undated}" if undated else ""))
if ooo: ok = False

# 4. topics all non-empty and have a heading
for t in ch['topics']:
    if not topic_notes(t).strip():
        print(f"      EMPTY TOPIC {t['id']}"); ok = False
print(f"   topics with content: {sum(1 for t in ch['topics'] if topic_notes(t).strip())}/{len(ch['topics'])}")

# 4b. questions must be normal open questions, never objective
# The user rejected objective questions: a question must not present options, and an
# answer must not be a bare letter. A short answer is fine for a factual question
# ("Siapakah tokoh itu?" -> "Jean Bodin"); it is only a problem when an essay-style
# stem ("Huraikan...", "Jelaskan...") is answered in a handful of words.
OPT   = re.compile(r'(?m)^\s*\**\s*[A-D]\s*[\.\)]\s+\S')
ESSAY = re.compile(r'\b(huraikan|jelaskan|terangkan|bandingkan|bincangkan|cadangkan|'
                   r'rasionalkan|nyatakan|mengapakah|bagaimanakah)\b', re.I)
qbad = []
for i, qq in enumerate(ch['questions']):
    if OPT.search(qq['q']): qbad.append((i, 'stem presents options'))
    if OPT.search(qq['a']): qbad.append((i, 'answer presents options'))
    if re.match(r'^\s*\**\s*[A-D]\s*[\.\)]', qq['a']): qbad.append((i, 'answer starts with a letter'))
    if ESSAY.search(qq['q']) and len(qq['a']) < 80:
        qbad.append((i, f'essay stem answered in {len(qq["a"])} chars'))
print(f"   questions: {len(ch['questions'])} | not normal open questions: {len(qbad)}")
for i, why in qbad: print(f"      q{i}: {why}")
if qbad: ok = False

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
    # Terminate a numbered question stem so it does not glue onto its own answer.
    # The module writes "1. Jelaskan latarbelakang pembentukan Dasar Ekonomi Baru[DEB]"
    # with no full stop, so the stem and the answer merged into one "sentence" that
    # could never match the notes (where the stem became a heading).
    term = []
    for i, L in enumerate(keep):
        nxt = keep[i+1] if i+1 < len(keep) else ''
        if (re.match(r'^\s*\d{1,2}\.\s+\S', L) and not L.rstrip().endswith(('.', '?', '!'))
                and not nxt.strip()):
            L = L.rstrip() + ' .'
        term.append(L)
    mod = '\n'.join(term)
    # Some chapters are typeset run-together -- "…wilayah yang sama.Pendekatan terawal…"
    # with no space after the full stop. Repair that before splitting, otherwise a whole
    # paragraph becomes one "sentence" that must match verbatim, which scored a chapter
    # that was in fact verbatim at 28%.
    mod = re.sub(r'([.?!])(?=[A-Za-z])', r'\1 ', mod)
    notes = '\n'.join(topic_notes(t) for t in ch['topics'])
    def norm(s):
        s = unicodedata.normalize('NFKC', s)
        for a,b in [('’',"'"),('‘',"'"),('“','"'),('”','"'),('–','-'),('—','-')]: s = s.replace(a,b)
        s = re.sub(r'!\[[^\]]*\]\([^)]*\)',' ',s); s = re.sub(r'\*\*','',s)
        # Drop short capitalised abbreviations however they are delimited. The module
        # writes "Dasar Ekonomi Baru[DEB]" and "Majlis Perundingan Negara[MAPEN]", while
        # the notes spell them "…Baru (DEB)" / "…Negara (MAPEN)". Without this every
        # such sentence looked like a missing answer (it once reported 23% for a chapter
        # whose text was verbatim).
        s = re.sub(r'[\[(]\s*[A-Z][A-Z.]{1,9}\s*[\])]', '', s)
        s = re.sub(r'\[[^\]]*\]','',s)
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
    rest = [s for s in miss if s not in art]
    # Separate "the answer is absent" from "the answer is there but the checker cannot
    # see it because the module's typos were corrected". The brief tells authors to fix
    # unambiguous misspellings, so an exact-substring test penalises them for doing it
    # right: one chapter full of typos scored 56% purely on that account. Compare by
    # shared character 4-grams instead, which is insensitive to a handful of edits.
    def grams(t, n=4):
        return {t[i:i+n] for i in range(max(0, len(t)-n+1))} or {t}
    NG = grams(nn)
    near, real = [], []
    for s in rest:
        g = grams(s)
        ratio = sum(1 for x in g if x in NG) / len(g)
        (near if ratio >= 0.85 else real).append((s, ratio))
    print(f"   module coverage {len(ms)-len(miss)}/{len(ms)} ({(len(ms)-len(miss))/len(ms):.0%}) "
          f"| question-stem artifacts {len(art)} | present modulo typo fixes {len(near)} "
          f"| substantive misses {len(real)}")
    for s, _ in real: print('      -', s[:150])

print('   RESULT:', 'PASS' if ok else 'CHECK ABOVE')
