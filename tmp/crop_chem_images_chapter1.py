import pymupdf
import os

doc = pymupdf.open('textbook/Chemistry Form 5 KSSM.pdf')
OUT_DIR = 'frontend/public/images'
os.makedirs(OUT_DIR, exist_ok=True)

images_to_crop = [
    # Chapter 1.1: Oxidation and Reduction
    {"name": "chem5-b1-redox-reactions.png", "page": 12, "bbox": (60, 140, 250, 200)}, # Figure 1.1
    {"name": "chem5-b1-magnesium-dry-ice.png", "page": 12, "bbox": (370, 155, 560, 210)}, # Photograph 1.1
    {"name": "chem5-b1-electron-transfer-distance-utube.png", "page": 15, "bbox": (240, 340, 560, 410)}, # Figure 1.2
    {"name": "chem5-b1-oxidising-agents.png", "page": 18, "bbox": (65, 215, 560, 415)}, # Table 1.1
    {"name": "chem5-b1-reducing-agents.png", "page": 18, "bbox": (65, 420, 560, 540)}, # Table 1.2
    {"name": "chem5-b1-iupac-iron-compound.png", "page": 22, "bbox": (265, 215, 560, 310)}, # Figure 1.4
    {"name": "chem5-b1-iupac-compound-names.png", "page": 22, "bbox": (65, 310, 560, 415)}, # Table 1.4
    {"name": "chem5-b1-iron-pills.png", "page": 23, "bbox": (340, 200, 560, 280)}, # Photograph 1.3
    {"name": "chem5-b1-displacement-zinc-copper-nitrate.png", "page": 24, "bbox": (65, 410, 340, 480)}, # Figure 1.8
    {"name": "chem5-b1-electrochemical-series.png", "page": 25, "bbox": (60, 140, 570, 420)}, # Figure 1.9
    {"name": "chem5-b1-group17-halogens.png", "page": 27, "bbox": (230, 220, 570, 390)}, # Figure 1.11
    {"name": "chem5-b1-halogen-displacement-reaction.png", "page": 27, "bbox": (65, 410, 220, 480)}, # Figure 1.10

    # Chapter 1.2: Standard Electrode Potential
    {"name": "chem5-b1-electrode-potential-dialog.png", "page": 30, "bbox": (275, 140, 560, 250)}, # Figure 1.13
    {"name": "chem5-b1-standard-hydrogen-electrode.png", "page": 30, "bbox": (65, 250, 260, 400)}, # Figure 1.14
    {"name": "chem5-b1-e0-zinc-apparatus.png", "page": 31, "bbox": (275, 250, 560, 400)}, # Figure 1.15
    {"name": "chem5-b1-standard-electrode-potential-series.png", "page": 32, "bbox": (60, 140, 570, 490)}, # Table 1.6
    {"name": "chem5-b1-e0-strength-relationship.png", "page": 33, "bbox": (65, 300, 560, 400)}, # Figure 1.16
    {"name": "chem5-b1-copper-silver-nitrate.png", "page": 33, "bbox": (340, 400, 560, 460)}, # Photograph 1.4(a)
    {"name": "chem5-b1-copper-magnesium-nitrate.png", "page": 34, "bbox": (390, 110, 560, 180)}, # Photograph 1.4(b)

    # Chapter 1.3: Voltaic Cell
    {"name": "chem5-b1-simple-chemical-cell.png", "page": 35, "bbox": (245, 180, 560, 380)}, # Figure 1.17
    {"name": "chem5-b1-potatoes-voltaic-cell.png", "page": 35, "bbox": (65, 380, 230, 440)}, # Photograph 1.5
    {"name": "chem5-b1-daniell-cell.png", "page": 36, "bbox": (65, 140, 560, 400)}, # Figure 1.18(a) and (b)

    # Chapter 1.4: Electrolytic Cell
    {"name": "chem5-b1-michael-faraday.png", "page": 39, "bbox": (275, 170, 560, 250)}, # Photograph 1.6
    {"name": "chem5-b1-electrolytes-tree-map.png", "page": 39, "bbox": (55, 250, 560, 480)}, # Figure 1.20
    {"name": "chem5-b1-molten-pbbr2-ions-flow.png", "page": 40, "bbox": (65, 190, 560, 360)}, # Figure 1.21
    {"name": "chem5-b1-differences-conductors-electrolytes.png", "page": 40, "bbox": (65, 360, 560, 490)}, # Table 1.8
    {"name": "chem5-b1-electrolysis-molten-pbbr2-setup.png", "page": 42, "bbox": (255, 310, 560, 470)}, # Figure 1.24
    {"name": "chem5-b1-molten-pbbr2-ion-movement.png", "page": 43, "bbox": (65, 250, 250, 420)}, # Figure 1.25
    {"name": "chem5-b1-pbbr2-observation-inference.png", "page": 43, "bbox": (265, 300, 560, 370)}, # Table 1.9
    {"name": "chem5-b1-flowchart-molten-pbbr2.png", "page": 44, "bbox": (55, 140, 560, 480)}, # Figure 1.26
    {"name": "chem5-b1-electrolytic-cell-cuso4-carbon.png", "page": 46, "bbox": (275, 280, 560, 400)}, # Figure 1.27
    {"name": "chem5-b1-cuso4-ion-movement.png", "page": 47, "bbox": (65, 240, 250, 370)}, # Figure 1.28
    {"name": "chem5-b1-cuso4-observation-inference.png", "page": 47, "bbox": (265, 300, 560, 370)}, # Table 1.10
    {"name": "chem5-b1-cuso4-halcell-e0.png", "page": 47, "bbox": (265, 380, 560, 490)}, # Half-cell E0 values in Table 1.10. Capturing separately if needed.
    {"name": "chem5-b1-flowchart-cuso4.png", "page": 48, "bbox": (55, 140, 560, 480)}, # Figure 1.29
    {"name": "chem5-b1-electrolytic-cell-hcl-setup.png", "page": 49, "bbox": (275, 310, 560, 430)}, # Figure 1.30
    {"name": "chem5-b1-voltaic-vs-electrolytic.png", "page": 51, "bbox": (65, 200, 560, 460)}, # Figure 1.32

    # Chapter 1.5: Extraction of Metal from Its Ore
    {"name": "chem5-b1-aluminium-extraction.png", "page": 53, "bbox": (255, 170, 560, 390)}, # Figure 1.37
    {"name": "chem5-b1-red-toxic-sludge.png", "page": 53, "bbox": (60, 420, 250, 490)}, # Photograph 1.10
    {"name": "chem5-b1-blast-furnace.png", "page": 54, "bbox": (265, 150, 560, 400)}, # Figure 1.38
    {"name": "chem5-b1-reactivity-series.png", "page": 55, "bbox": (65, 270, 570, 480)}, # Figure 1.39
    {"name": "chem5-b1-welding-railway-track.png", "page": 56, "bbox": (275, 150, 560, 250)}, # Photograph 1.11

    # Chapter 1.6: Rusting
    {"name": "chem5-b1-rusting-mechanism.png", "page": 58, "bbox": (255, 170, 560, 400)}, # Figure 1.41
    {"name": "chem5-b1-effect-other-metals-rusting-setup.png", "page": 59, "bbox": (55, 160, 560, 380)}, # Figure 1.42
    {"name": "chem5-b1-sacrificial-protection.png", "page": 60, "bbox": (265, 220, 560, 350)}, # Figure 1.43
]

for img in images_to_crop:
    page_num_in_pdf = img["page"] - 1 # Convert to 0-indexed for PyMuPDF
    page = doc[page_num_in_pdf]
    rect = pymupdf.Rect(img["bbox"])
    pix = page.get_pixmap(clip=rect, dpi=250)
    output_path = os.path.join(OUT_DIR, img["name"])
    pix.save(output_path)
    print(f"Saved {output_path}")

doc.close()
print("All specified images cropped.")