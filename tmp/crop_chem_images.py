import pymupdf
import os

doc = pymupdf.open('textbook/Chemistry Form 5 KSSM.pdf')
OUT_DIR = 'frontend/public/images'
os.makedirs(OUT_DIR, exist_ok=True)

# Coordinates are approximate and may need adjustment after visual inspection.
# (x0, y0, x1, y1) for bbox. DPI is 250 as per convention.
# PDF page numbers are 1-indexed, but pymupdf uses 0-indexed.
# So, pdf_page = textbook_page - 1

images_to_crop = [
    # Chapter 1.1: Oxidation and Reduction
    {"name": "chem5-b1-redox-reactions.png", "page": 12, "bbox": (50, 140, 500, 200)}, # Figure 1.1
    {"name": "chem5-b1-magnesium-dry-ice.png", "page": 12, "bbox": (370, 155, 560, 210)}, # Photograph 1.1
    {"name": "chem5-b1-electron-transfer-distance.png", "page": 15, "bbox": (240, 340, 560, 410)}, # Figure 1.2
    {"name": "chem5-b1-oxidising-agents.png", "page": 18, "bbox": (70, 220, 560, 420)}, # Table 1.1
    {"name": "chem5-b1-reducing-agents.png", "page": 18, "bbox": (70, 425, 560, 550)}, # Table 1.2
    {"name": "chem5-b1-iupac-iron-compound.png", "page": 22, "bbox": (270, 220, 560, 310)}, # Figure 1.4
    {"name": "chem5-b1-iupac-compound-names.png", "page": 22, "bbox": (70, 310, 560, 420)}, # Table 1.4
    {"name": "chem5-b1-iron-pills.png", "page": 23, "bbox": (340, 200, 560, 280)}, # Photograph 1.3
    {"name": "chem5-b1-displacement-zinc-copper-nitrate.png", "page": 24, "bbox": (70, 410, 350, 480)}, # Figure 1.8
    {"name": "chem5-b1-electrochemical-series.png", "page": 25, "bbox": (60, 140, 570, 420)}, # Figure 1.9
    {"name": "chem5-b1-group17-halogens.png", "page": 27, "bbox": (240, 230, 560, 390)}, # Figure 1.11, adjusted based on existing, but the new file uses figure 1.11 as a text block, not an image. Re-evaluate.
    {"name": "chem5-b1-halogen-displacement-reaction.png", "page": 27, "bbox": (70, 410, 230, 480)}, # Figure 1.10 (Chlorine water, KBr solution)

    # Chapter 1.2: Standard Electrode Potential
    {"name": "chem5-b1-electrode-potential-dialog.png", "page": 30, "bbox": (280, 140, 560, 250)}, # Figure 1.13 Understanding electrode potential
    {"name": "chem5-b1-standard-hydrogen-electrode.png", "page": 30, "bbox": (70, 250, 270, 400)}, # Figure 1.14 Standard hydrogen electrode
    {"name": "chem5-b1-e0-zinc-apparatus.png", "page": 31, "bbox": (280, 250, 560, 400)}, # Figure 1.15 Apparatus set-up to determine standard electrode potential, E0 of zinc
    {"name": "chem5-b1-standard-electrode-potential-series.png", "page": 32, "bbox": (60, 140, 560, 490)}, # Table 1.6
    {"name": "chem5-b1-e0-strength-relationship.png", "page": 33, "bbox": (70, 300, 560, 400)}, # Figure 1.16 The relationship between E0 value to the strength of a substance as an oxidizing agent and a reducing agent
    {"name": "chem5-b1-copper-silver-nitrate.png", "page": 33, "bbox": (350, 400, 560, 460)}, # Photograph 1.4(a) Copper wire, Cu in silver nitrate, AgNO3 solution
    {"name": "chem5-b1-copper-magnesium-nitrate.png", "page": 34, "bbox": (400, 110, 560, 180)}, # Photograph 1.4(b) Copper wire, Cu in magnesium nitrate, Mg(NO3)2 solution

    # Chapter 1.3: Voltaic Cell
    {"name": "chem5-b1-simple-chemical-cell.png", "page": 35, "bbox": (250, 180, 560, 380)}, # Figure 1.17 Example of a simple chemical cell
    {"name": "chem5-b1-potatoes-voltaic-cell.png", "page": 35, "bbox": (70, 380, 240, 440)}, # Photograph 1.5 Voltaic cell from potatoes as a source of electricity
    {"name": "chem5-b1-daniell-cell.png", "page": 36, "bbox": (70, 140, 560, 400)}, # Figure 1.18(a) and (b) Daniell cell

    # Chapter 1.4: Electrolytic Cell
    {"name": "chem5-b1-michael-faraday.png", "page": 39, "bbox": (280, 170, 560, 250)}, # Photograph 1.6 Michael Faraday
    {"name": "chem5-b1-electrolytes-tree-map.png", "page": 39, "bbox": (60, 250, 560, 480)}, # Figure 1.20 The relationship between electrical conductivity and presence of free moving ions
    {"name": "chem5-b1-molten-pbbr2-ions.png", "page": 40, "bbox": (70, 190, 560, 360)}, # Figure 1.21 Electrolytes can conduct electricity due to the presence of ions that move freely
    {"name": "chem5-b1-electrolysis-molten-pbbr2.png", "page": 42, "bbox": (260, 310, 560, 470)}, # Figure 1.24 Electrolysis of molten lead(II) bromide, PbBr2
    {"name": "chem5-b1-flowchart-molten-pbbr2.png", "page": 44, "bbox": (60, 140, 560, 480)}, # Figure 1.26 Flow chart for the electrolysis of molten lead(II) bromide, PbBr2
    {"name": "chem5-b1-electrolytic-cell-carbon-electrodes.png", "page": 46, "bbox": (280, 280, 560, 400)}, # Figure 1.27 Electrolysis of CuSO4 with carbon electrodes
    {"name": "chem5-b1-flowchart-cuso4.png", "page": 48, "bbox": (60, 140, 560, 480)}, # Figure 1.29 Flow chart of the electrolysis of copper(II) sulphate, CuSO4 solution
    {"name": "chem5-b1-electrolytic-cell-hcl.png", "page": 49, "bbox": (280, 310, 560, 430)}, # Figure 1.30 Electrolysis of HCl with carbon electrodes
    {"name": "chem5-b1-voltaic-vs-electrolytic.png", "page": 51, "bbox": (70, 200, 560, 460)}, # Figure 1.32 Similarities and differences between voltaic and electrolytic cells

    # Chapter 1.5: Extraction of Metal from Its Ore
    {"name": "chem5-b1-aluminium-extraction.png", "page": 53, "bbox": (260, 170, 560, 390)}, # Figure 1.37 Extraction of aluminium from molten aluminium oxide, Al2O3 by electrolysis
    {"name": "chem5-b1-blast-furnace.png", "page": 54, "bbox": (270, 150, 560, 400)}, # Figure 1.38 Blast furnace
    {"name": "chem5-b1-reactivity-series.png", "page": 55, "bbox": (70, 270, 560, 480)}, # Figure 1.39 Reactivity series of metal

    # Chapter 1.6: Rusting
    {"name": "chem5-b1-rusting-mechanism.png", "page": 58, "bbox": (260, 170, 560, 400)}, # Figure 1.41 Mechanism of rusting
    {"name": "chem5-b1-effect-other-metals-rusting.png", "page": 59, "bbox": (60, 160, 560, 380)}, # Figure 1.42 Test tube set-up for the effect of other metals on rusting
    {"name": "chem5-b1-sacrificial-protection.png", "page": 60, "bbox": (270, 220, 560, 350)}, # Figure 1.43 Sacrificial protection of iron pipe with magnesium
]

for img in images_to_crop:
    page = doc[img["page"] - 1]  # Convert to 0-indexed
    rect = pymupdf.Rect(img["bbox"])
    pix = page.get_pixmap(clip=rect, dpi=250)
    output_path = os.path.join(OUT_DIR, img["name"])
    pix.save(output_path)
    print(f"Saved {output_path}")

doc.close()
print("All specified images cropped.")
