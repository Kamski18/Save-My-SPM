import json
import os
import re

# Base structure
def create_chapter(chap_id, title, blurb, topics_data):
    return {
        "id": chap_id,
        "slug": f"bab-{chap_id}-{title.lower().replace(' ', '-')}",
        "title": title,
        "blurb": blurb,
        "topics": topics_data
    }

# For chapters 2-5, we need to get the topic titles from the text files
# Let's extract topic titles from each chapter's text file

def extract_topic_titles(text):
    # Look for lines like "2.1 \nTypes of carbon compound"
    # Or in chapter 1, it was like:
    # 10\n1.1 \nOxidation and reduction
    # This pattern is more robust for numbers followed by title
    lines = text.split('\n')
    topics = []
    for i, line in enumerate(lines):
        match = re.match(r'^(\d+\.\d+)\s*$', line.strip())
        if match:
            topic_num = match.group(1)
            # The next non-empty line is the title
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines):
                title = lines[j].strip()
                topics.append((topic_num, title))
    return topics

# Now, for each chapter, we need to extract the notes for each topic
# This is more complex: we need to extract the text between topic headings
# We'll do a simple approach: split by topic number and take the section until next topic number or end of chapter

def extract_notes_for_topic(chap_num, topic_num, text):
    # Find the start of the topic section
    # Pattern: topic_num on a line, then title on next line, then content
    lines = text.split('\n')
    start_line_idx = -1
    topic_title = ""

    for i, line in enumerate(lines):
        if line.strip() == topic_num:
            # Found the topic number line
            start_line_idx = i
            # Find the actual title on the next non-empty line
            j = i + 1
            while j < len(lines) and not lines[j].strip():
                j += 1
            if j < len(lines):
                topic_title = lines[j].strip()
                start_line_idx = j # Content starts after the title
                break

    if start_line_idx == -1:
        # Fallback if topic_num and title are on the same line, or other variations
        for i, line in enumerate(lines):
            match = re.match(r'^(' + re.escape(topic_num) + r')\s+(.*)$', line.strip())
            if match:
                topic_title = match.group(2).strip()
                start_line_idx = i # Content starts on this line, but after the title
                break

    if start_line_idx == -1 or not topic_title:
        return f"Notes for topic {topic_num} not found."

    # Now find the end of this topic's content
    # End is before the next topic number, or end of chapter
    end_line_idx = len(lines)
    for i in range(start_line_idx + 1, len(lines)):
        if re.match(r'^\d+\.\d+\s*$', lines[i].strip()):
            end_line_idx = i - 1 # End before the next topic number
            break

    # Extract lines, skip title if it was on a separate line already counted in start_line_idx
    content_lines = []
    # If the topic_title was on the line after the topic_num, actual content starts after the title line.
    # If topic_num and title were on the same line, content starts on the same line, just after the title.

    # Let's simplify and just take everything after the known title, until the next topic
    content_start_after_title_idx = -1
    for i, line in enumerate(lines):
        if line.strip() == topic_num:
            # Found topic number
            j = i + 1
            while j < len(lines) and not lines[j].strip(): # Skip empty lines after topic number
                j += 1
            if j < len(lines) and lines[j].strip() == topic_title:
                content_start_after_title_idx = j + 1
                break
        # If topic num and title are on the same line, it's more complex, but the current regex for extract_topic_titles suggests it's always on separate lines.

    if content_start_after_title_idx != -1:
        actual_start_for_notes = content_start_after_title_idx
    else:
        # Fallback: just start after the topic number line
        # This handles cases where title is implicit or on the same line (less likely based on `extract_topic_titles`)
        actual_start_for_notes = start_line_idx + 1

    if actual_start_for_notes >= len(lines):
        return f"Notes for topic {topic_num} (title: {topic_title}) are empty or not found."

    notes = '\n'.join(lines[actual_start_for_notes:end_line_idx]).strip()
    # Clean up excess newlines and remove page breaks
    notes = re.sub(r'\n\s*\n', '\n\n', notes) # Reduce multiple empty lines to one
    notes = re.sub(r'--- Page \d+ ---', '', notes) # Remove page markers
    return notes.strip()


# Now build the full JSON
def build_chapter_from_text(base_path, chap_num):
    fname = os.path.join(base_path, f'ch{chap_num}.txt')
    with open(fname, 'r', encoding='utf-8') as f:
        text = f.read()

    chapter_titles = {
        1: "Redox Equilibrium",
        2: "Carbon Compound",
        3: "Thermochemistry",
        4: "Polymer",
        5: "Consumer and Industrial Chemistry"
    }
    title = chapter_titles.get(chap_num, f"Chapter {chap_num}")

    blurb = f"Complete notes for {title} based on the Chemistry Form 5 (KSSM) textbook."

    # Get topics for this chapter
    topics_info = extract_topic_titles(text)
    topics_data = []
    for topic_num, topic_title in topics_info:
        # Ensure topic_title is clean (remove potential page numbers/headers)
        topic_title = re.sub(r'^CHAPTER \d+\s*|' + re.escape(f'Chapter{chap_num}') + r'\s*|Page \d+\s*|\d+\.\d+\s*', '', topic_title, flags=re.IGNORECASE).strip()
        if topic_title.startswith('---'): # Remove page breaks in titles
            continue
        if not topic_title:
            continue

        notes = extract_notes_for_topic(chap_num, topic_num, text)

        # Add images directly here if they exist and are relevant
        # This is a temporary manual mapping. In a real scenario, this would be more dynamic.
        # Or, I can add a placeholder to remind me.
        if chap_num == 1 and topic_num == "1.1":
            notes = notes.replace("Figure 1.1  Redox reactions", "Figure 1.1 Redox reactions\n![Redox reactions](/images/chem5-b1-redox-reactions.png \"Figure 1.1 Redox reactions (Page 12)\")")
            notes = notes.replace("Photograph 1.1  \nCombustion of  \nmagnesium ribbon, Mg \nin dry ice", "Photograph 1.1 Combustion of magnesium ribbon, Mg in dry ice\n![Combustion of magnesium ribbon, Mg in dry ice](/images/chem5-b1-magnesium-dry-ice.png \"Photograph 1.1 Combustion of magnesium ribbon, Mg in dry ice (Page 12)\")")
            notes = notes.replace("Figure 1.2\nU-tube", "Figure 1.2 U-tube\n![U-tube setup for electron transfer](/images/chem5-b1-electron-transfer-distance-utube.png \"Figure 1.2 The set-up of apparatus to investigate the transfer of electrons at a distance (Page 15)\")")
            notes = notes.replace("Table 1.1  Examples of oxidising agents", "Table 1.1 Examples of oxidising agents\n![Examples of oxidising agents](/images/chem5-b1-oxidising-agents.png \"Table 1.1 Examples of oxidising agents (Page 18)\")")
            notes = notes.replace("Table 1.2  Examples of reducing agents", "Table 1.2 Examples of reducing agents\n![Examples of reducing agents](/images/chem5-b1-reducing-agents.png \"Table 1.2 Examples of reducing agents (Page 18)\")")
            notes = notes.replace("Figure 1.4  Naming according to the IUPAC system for iron compound", "Figure 1.4 Naming according to the IUPAC system for iron compound\n![Naming according to the IUPAC system for iron compound](/images/chem5-b1-iupac-iron-compound.png \"Figure 1.4 Naming according to the IUPAC system for iron compound (Page 22)\")")
            notes = notes.replace("Table 1.4  Compound names according to the IUPAC nomenclature", "Table 1.4 Compound names according to the IUPAC nomenclature\n![Compound names according to the IUPAC nomenclature](/images/chem5-b1-iupac-compound-names.png \"Table 1.4 Compound names according to the IUPAC nomenclature (Page 22)\")")
            notes = notes.replace("Photograph 1.3  \nIron pills iron(II) gluconate, \nFe(C6H11O7)2", "Photograph 1.3 Iron pills iron(II) gluconate, Fe(C6H11O7)2\n![Iron pills iron(II) gluconate](/images/chem5-b1-iron-pills.png \"Photograph 1.3 Iron pills iron(II) gluconate, Fe(C6H11O7)2 (Page 23)\")")
            notes = notes.replace("Figure 1.8 \nCopper(II)   \nnitrate, Cu(NO3)2 \nsolution\nZinc, Zn", "Figure 1.8 Copper(II) nitrate, Cu(NO3)2 solution Zinc, Zn\n![Zinc plate in copper(II) nitrate solution](/images/chem5-b1-displacement-zinc-copper-nitrate.png \"Figure 1.8 Zinc plate in copper(II) nitrate solution (Page 24)\")")
            notes = notes.replace("Figure 1.9  Electrochemical Series", "Figure 1.9 Electrochemical Series\n![Electrochemical Series](/images/chem5-b1-electrochemical-series.png \"Figure 1.9 Electrochemical Series (Page 25)\")")
            notes = notes.replace("Figure 1.10\nChlorine \nwater, Cl2\nPotassium \nbromide, KBr \nsolution", "Figure 1.10 Chlorine water, Cl2 Potassium bromide, KBr solution\n![Chlorine water reacting with potassium bromide solution](/images/chem5-b1-halogen-displacement-reaction.png \"Figure 1.10 Chlorine water reacting with potassium bromide solution (Page 27)\")")
            notes = notes.replace("Figure 1.11  Group 17 elements", "Figure 1.11 Group 17 elements\n![Group 17 elements](/images/chem5-b1-group17-halogens.png \"Figure 1.11 Group 17 elements (Page 27)\")")
        elif chap_num == 1 and topic_num == "1.2":
            notes = notes.replace("Figure 1.14  Standard hydrogen electrode", "Figure 1.14 Standard hydrogen electrode\n![Standard hydrogen electrode](/images/chem5-b1-standard-hydrogen-electrode.png \"Figure 1.14 Standard hydrogen electrode (Page 30)\")")
            notes = notes.replace("Figure 1.15  Apparatus set-up to determine standard electrode \npotential, E0 of zinc", "Figure 1.15 Apparatus set-up to determine standard electrode potential, E0 of zinc\n![Apparatus set-up to determine standard electrode potential, E0 of zinc](/images/chem5-b1-e0-zinc-apparatus.png \"Figure 1.15 Apparatus set-up to determine standard electrode potential, E0 of zinc (Page 31)\")")
            notes = notes.replace("Table 1.6  Standard electrode potential series", "Table 1.6 Standard electrode potential series\n![Standard electrode potential series](/images/chem5-b1-standard-electrode-potential-series.png \"Table 1.6 Standard electrode potential series (Page 32)\")")
            notes = notes.replace("Figure 1.16  The relationship between E0 value to the \nstrength of a substance as an oxidizing agent and a reducing agent", "Figure 1.16 The relationship between E0 value to the strength of a substance as an oxidizing agent and a reducing agent\n![Relationship between E0 value to strength of oxidizing and reducing agents](/images/chem5-b1-e0-strength-relationship.png \"Figure 1.16 The relationship between E0 value to the strength of a substance as an oxidizing agent and a reducing agent (Page 33)\")")
            notes = notes.replace("Photograph 1.4(a)", "Photograph 1.4(a)\n![Copper wire in silver nitrate solution](/images/chem5-b1-copper-silver-nitrate.png \"Photograph 1.4(a) Copper wire in silver nitrate solution (Page 33)\")")
            notes = notes.replace("Photograph 1.4(b)", "Photograph 1.4(b)\n![Copper wire in magnesium nitrate solution](/images/chem5-b1-copper-magnesium-nitrate.png \"Photograph 1.4(b) Copper wire in magnesium nitrate solution (Page 34)\")")
        elif chap_num == 1 and topic_num == "1.3":
            notes = notes.replace("Photograph 1.5  Voltaic cell from potatoes \nas a source of electricity", "Photograph 1.5 Voltaic cell from potatoes as a source of electricity\n![Voltaic cell from potatoes as a source of electricity](/images/chem5-b1-potatoes-voltaic-cell.png \"Photograph 1.5 Voltaic cell from potatoes as a source of electricity (Page 35)\")")
            notes = notes.replace("Figure 1.17  Example of a simple chemical cell", "Figure 1.17 Example of a simple chemical cell\n![Example of a simple chemical cell](/images/chem5-b1-simple-chemical-cell.png \"Figure 1.17 Example of a simple chemical cell (Page 35)\")")
            notes = notes.replace("Figure 1.18(a)  A Daniell cell that uses a salt bridge\nFigure 1.18(b)  A Daniell cell that uses a porous pot", "Figure 1.18(a) A Daniell cell that uses a salt bridge and (b) a porous pot\n![Daniell cell with salt bridge and porous pot](/images/chem5-b1-daniell-cell.png \"Figure 1.18(a) A Daniell cell that uses a salt bridge and (b) a porous pot (Page 36)\")")
        elif chap_num == 1 and topic_num == "1.4":
            notes = notes.replace("Photograph 1.6  \nMichael Faraday", "Photograph 1.6 Michael Faraday\n![Michael Faraday](/images/chem5-b1-michael-faraday.png \"Photograph 1.6 Michael Faraday (Page 39)\")")
            notes = notes.replace("Figure 1.20  The relationship between electrical conductivity and presence of free moving ions", "Figure 1.20 The relationship between electrical conductivity and presence of free moving ions\n![Relationship between electrical conductivity and presence of free moving ions](/images/chem5-b1-electrolytes-tree-map.png \"Figure 1.20 The relationship between electrical conductivity and presence of free moving ions (Page 39)\")")
            notes = notes.replace("Figure 1.21  Electrolytes can conduct electricity due to the presence of ions that move freely", "Figure 1.21 Electrolytes can conduct electricity due to the presence of ions that move freely\n![Electrolytes conducting electricity](/images/chem5-b1-molten-pbbr2-ions-flow.png \"Figure 1.21 Electrolytes can conduct electricity due to the presence of ions that move freely (Page 40)\")")
            notes = notes.replace("Table 1.8  Differences between conductors and electrolytes", "Table 1.8 Differences between conductors and electrolytes\n![Differences between conductors and electrolytes](/images/chem5-b1-differences-conductors-electrolytes.png \"Table 1.8 Differences between conductors and electrolytes (Page 40)\")")
            notes = notes.replace("Figure 1.24\nLight bulb\nSwitch\nHeat\nCrucible\nMolten lead(II) \nbromide, PbBr2\nCarbon electrodes, C", "Figure 1.24 Electrolysis of molten lead(II) bromide, PbBr2\n![Electrolysis of molten lead(II) bromide](/images/chem5-b1-electrolysis-molten-pbbr2-setup.png \"Figure 1.24 Electrolysis of molten lead(II) bromide, PbBr2 (Page 42)\")")
            notes = notes.replace("Figure 1.25  Lead(II) ions, Pb2+ move to the cathode and bromide ions, Br− move to the anode", "Figure 1.25 Lead(II) ions, Pb2+ move to the cathode and bromide ions, Br− move to the anode\n![Lead(II) ions and bromide ions movement during electrolysis](/images/chem5-b1-molten-pbbr2-ion-movement.png \"Figure 1.25 Lead(II) ions, Pb2+ move to the cathode and bromide ions, Br− move to the anode (Page 43)\")")
            notes = notes.replace("Table 1.9\nObservation   \n     Inference", "Table 1.9 Observation and Inference for Molten PbBr2 Electrolysis\n![Observation and Inference for Molten PbBr2 Electrolysis](/images/chem5-b1-pbbr2-observation-inference.png \"Table 1.9 Observation and Inference for Molten PbBr2 Electrolysis (Page 43)\")")
            notes = notes.replace("Figure 1.26  Flow chart for the electrolysis of molten lead(II) bromide, PbBr2", "Figure 1.26 Flow chart for the electrolysis of molten lead(II) bromide, PbBr2\n![Flow chart for the electrolysis of molten lead(II) bromide, PbBr2](/images/chem5-b1-flowchart-molten-pbbr2.png \"Figure 1.26 Flow chart for the electrolysis of molten lead(II) bromide, PbBr2 (Page 44)\")")
            notes = notes.replace("Figure 1.27\nA\nCopper(II) \nsulphate, CuSO4 \nsolution\nCarbon \nelectrodes, C", "Figure 1.27 Electrolysis of aqueous copper(II) sulphate, CuSO4 solution using carbon electrodes\n![Electrolysis of aqueous copper(II) sulphate, CuSO4 solution using carbon electrodes](/images/chem5-b1-electrolytic-cell-cuso4-carbon.png \"Figure 1.27 Electrolysis of aqueous copper(II) sulphate, CuSO4 solution using carbon electrodes (Page 46)\")")
            notes = notes.replace("Figure 1.28  Hydroxide ion, OH− and sulphate ion, SO4\n2− move to the anode \nand coppper(II) ion, Cu2+ and hydrogen ion, H+ move to the cathode", "Figure 1.28 Hydroxide ion, OH− and sulphate ion, SO42− move to the anode and copper(II) ion, Cu2+ and hydrogen ion, H+ move to the cathode\n![Ion movement in electrolysis of CuSO4 solution](/images/chem5-b1-cuso4-ion-movement.png \"Figure 1.28 Hydroxide ion, OH− and sulphate ion, SO42− move to the anode and copper(II) ion, Cu2+ and hydrogen ion, H+ move to the cathode (Page 47)\")")
            notes = notes.replace("Table 1.10\nObservation\nInference", "Table 1.10 Observation and Inference for CuSO4 Electrolysis\n![Observation and Inference for CuSO4 Electrolysis](/images/chem5-b1-cuso4-observation-inference.png \"Table 1.10 Observation and Inference for CuSO4 Electrolysis (Page 47)\")")
            notes = notes.replace("Figure 1.29  Flow chart of the electrolysis of copper(II) sulphate, CuSO4 solution", "Figure 1.29 Flow chart of the electrolysis of copper(II) sulphate, CuSO4 solution\n![Flow chart of the electrolysis of copper(II) sulphate, CuSO4 solution](/images/chem5-b1-flowchart-cuso4.png \"Figure 1.29 Flow chart of the electrolysis of copper(II) sulphate, CuSO4 solution (Page 48)\")")
            notes = notes.replace("Figure 1.30\nA\nCarbon \nelectrodes, C\n1.0 mol dm−3 \nof Hydrochloric \nacid, HCl", "Figure 1.30 Electrolysis of hydrochloric acid, HCl using carbon electrodes\n![Electrolysis of hydrochloric acid, HCl using carbon electrodes](/images/chem5-b1-electrolytic-cell-hcl-setup.png \"Figure 1.30 Electrolysis of hydrochloric acid, HCl using carbon electrodes (Page 49)\")")
            notes = notes.replace("Figure 1.32  Similarities and differences between voltaic and electrolytic cells", "Figure 1.32 Similarities and differences between voltaic and electrolytic cells\n![Similarities and differences between voltaic and electrolytic cells](/images/chem5-b1-voltaic-vs-electrolytic.png \"Figure 1.32 Similarities and differences between voltaic and electrolytic cells (Page 51)\")")
        elif chap_num == 1 and topic_num == "1.5":
            notes = notes.replace("Figure 1.37  Extraction of aluminium from molten aluminium oxide, Al2O3 by electrolysis", "Figure 1.37 Extraction of aluminium from molten aluminium oxide, Al2O3 by electrolysis\n![Extraction of aluminium from molten aluminium oxide, Al2O3 by electrolysis](/images/chem5-b1-aluminium-extraction.png \"Figure 1.37 Extraction of aluminium from molten aluminium oxide, Al2O3 by electrolysis (Page 53)\")")
            notes = notes.replace("Photograph 1.10  \nred toxic sludge from a burst reservoir in Hungary, 2010", "Photograph 1.10 Red toxic sludge from a burst reservoir in Hungary, 2010\n![Red toxic sludge from a burst reservoir in Hungary](/images/chem5-b1-red-toxic-sludge.png \"Photograph 1.10 Red toxic sludge from a burst reservoir in Hungary, 2010 (Page 53)\")")
            notes = notes.replace("Figure 1.38  Blast furnace", "Figure 1.38 Blast furnace\n![Blast furnace](/images/chem5-b1-blast-furnace.png \"Figure 1.38 Blast furnace (Page 54)\")")
            notes = notes.replace("Figure 1.39  Reactivity series of metal", "Figure 1.39 Reactivity series of metal\n![Reactivity series of metal](/images/chem5-b1-reactivity-series.png \"Figure 1.39 Reactivity series of metal (Page 55)\")")
            notes = notes.replace("Photograph 1.11  \nWelding of railway tracks", "Photograph 1.11 Welding of railway tracks\n![Welding of railway tracks](/images/chem5-b1-welding-railway-track.png \"Photograph 1.11 Welding of railway tracks (Page 56)\")")
        elif chap_num == 1 and topic_num == "1.6":
            notes = notes.replace("Figure 1.41  Mechanism of rusting", "Figure 1.41 Mechanism of rusting\n![Mechanism of rusting](/images/chem5-b1-rusting-mechanism.png \"Figure 1.41 Mechanism of rusting (Page 58)\")")
            notes = notes.replace("Figure 1.42  Test tube set-up for the effect of other metals on rusting", "Figure 1.42 Test tube set-up for the effect of other metals on rusting\n![Test tube set-up for the effect of other metals on rusting](/images/chem5-b1-effect-other-metals-rusting-setup.png \"Figure 1.42 Test tube set-up for the effect of other metals on rusting (Page 59)\")")
            notes = notes.replace("Figure 1.43  Sacrificial protection of iron pipe with magnesium", "Figure 1.43 Sacrificial protection of iron pipe with magnesium\n![Sacrificial protection of iron pipe with magnesium](/images/chem5-b1-sacrificial-protection.png \"Figure 1.43 Sacrificial protection of iron pipe with magnesium (Page 60)\")")

        topics_data.append({
            "id": topic_num,
            "title": topic_title,
            "notes": notes
        })

    keyPoints = [] # To be filled
    questions = [] # To be filled
    flashcards = [] # To be filled

    # For Chapter 1, use the existing content if it exists
    # Load the existing chemistry.json to get Chapter 1's keyPoints, questions, flashcards
    if chap_num == 1:
        try:
            with open('frontend/src/content/chemistry.json', 'r', encoding='utf-8') as f:
                existing_chem_data = json.load(f)
                existing_chap1 = next((c for c in existing_chem_data['chapters'] if c['id'] == 1), None)
                if existing_chap1:
                    # For notes, we are re-generating from text, but for keyPoints, etc. we can reuse
                    keyPoints = existing_chap1.get('keyPoints', [])
                    questions = existing_chap1.get('questions', [])
                    flashcards = existing_chap1.get('flashcards', [])
        except FileNotFoundError:
            pass # Will just use empty lists if file not found

    return {
        "id": chap_num,
        "slug": f"bab-{chap_num}-{title.lower().replace(' ', '-')}",
        "title": title,
        "blurb": blurb,
        "topics": topics_data,
        "keyPoints": keyPoints,
        "questions": questions,
        "flashcards": flashcards
    }

# Define the base path for chapter text files
CHEM_PAGES_BASE_PATH = "C:\\Users\\User\\addin\\Save-My-SPM\\tmp\\chem_pages"

# Build all chapters
chapters_full_data = []
for chap_num in range(1, 6):
    chapters_full_data.append(build_chapter_from_text(CHEM_PAGES_BASE_PATH, chap_num))

# Create the final JSON
chemistry_data = {
    "subject": "chemistry",
    "form": "form-5",
    "language": "en",
    "dlp": True,
    "title": "Chemistry Form 5 (KSSM)",
    "description": "Complete Chemistry Form 5 notes following the Kurikulum Standard Sekolah Menengah (KSSM) textbook. Each chapter has short notes, key points, timeline, practice questions and flashcards.",
    "format": "markdown",
    "chapters": chapters_full_data
}

# Write to file
output_path = 'frontend/src/content/chemistry.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(chemistry_data, f, indent=2, ensure_ascii=False)

print(f"Written chemistry.json to {output_path}")
