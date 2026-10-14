#!/usr/bin/env python3
"""Extract all chapter text from Chemistry Form 5 textbook."""
import pymupdf, os, sys

doc = pymupdf.open('textbook/Chemistry Form 5 KSSM.pdf')
OUT = 'tmp/chem_pages'
os.makedirs(OUT, exist_ok=True)

# Chapter boundaries from TOC
chapters = [(1, 10, 69), (2, 70, 121), (3, 122, 152), (4, 153, 174), (5, 175, 205)]

for ch_num, start, end in chapters:
    fname = os.path.join(OUT, f'ch{ch_num}.txt')
    with open(fname, 'w', encoding='utf-8') as f:
        f.write(f'CHAPTER {ch_num}\n')
        f.write('='*60 + '\n')
        for i in range(start-1, min(end, len(doc))):
            text = doc[i].get_text()
            lines = text.strip().split('\n')
            clean_lines = []
            for line in lines:
                stripped = line.strip()
                if stripped.isdigit() and len(stripped) <= 3:
                    continue
                clean_lines.append(line)
            clean_text = '\n'.join(clean_lines).strip()
            if clean_text and len(clean_text) > 20:
                f.write(f'\n--- Page {i+1} ---\n')
                f.write(clean_text + '\n')
    print(f"Saved {fname}")

doc.close()
print("Done.")