# ceng383-prim-app
# CENG 383 Project: Interactive Prim's Algorithm Learning App

An AI-assisted, zero-dependency interactive web application designed to teach Minimum Spanning Trees (MST) and Prim's Algorithm from scratch to beginners, paired with a standalone Node.js CLI implementation of Prim's algorithm.

## Team Members
- **Alparslan Tanrıverdi** (202311301)
- **Eylül Rabia Çiçeklitaş** (202311030)

**Course:** CENG 383 — Algorithms, Çankaya University (Fall 2026)  
**Demo Video:** [Watch on Google Drive](https://drive.google.com/file/d/1IrCjhoiAugn5P3DcE9LPJhRdXLUs17nv/view?usp=sharing)  
**AI Prompt Log:** [View on Google Sheets](https://docs.google.com/spreadsheets/d/1qGVkHnGuRRvuQ0DA5Gz1aKlf-h5sFO8c0WLktkhCNTI/edit?usp=sharing)

---

## Requirements & Installation
- **Web App:** No installation or build step required. Runs directly in Google Chrome on Windows 11.
- **CLI Test Mode:** [Node.js](https://nodejs.org/) (v16 or newer) is required to run the standalone Prim core from the terminal.

Clone the repository:
git clone https://github.com/rabiactas/ceng383-prim-app.git
cd ceng383-prim-app

---

## How to Run the Web Application
- **One-Click Option:** Double-click `index.html` to open the application directly in Google Chrome.
- **Local Server Option (optional):**
  npx serve .
  Then open the displayed local URL in your browser.

### Features Included
1. **Six Ordered Teaching Stages:** Graphs → Weights & Spanning Trees → The MST Problem → Prim's Idea (with wrong-rule counter-example) → Prim Step by Step → From Idea to Program.
2. **Stage Checks:** Every stage ends with an interactive paginated quiz with per-option feedback.
3. **Watch Mode & Student Mode (Stage 5):** Step forward/backward (`Next` / `Back`) viewing the tree, candidate edges, key/parent table, Priority Queue, and highlighted pseudocode; or pick the next vertex yourself with explanations for wrong picks.
4. **Real Prim Core:** All results are computed dynamically by our own Prim implementation (no hard-coded answers).
5. **Extras & Accessibility:** Custom graph editor, selectable start vertex, full keyboard-only navigation (`Tab` / `Enter`), and a global **Colorblind Mode** toggle.

---

## How to Run the Standalone CLI Tests
Run the standalone Prim implementation on any graph file in the course format (`n m` followed by `m` lines of `u v w`):

node src/prim.js tests/T1.txt

Expected output format:
weight <total> edges <number of tree edges> connected <yes|no>

To run all course test cases (`T1`–`T10`) and our custom tests:
for i in 1 2 3 4 5 6 7 8 9 10; do
  echo -n "T$i: "
  node src/prim.js tests/T$i.txt
done
(On Windows PowerShell:)
1..10 | ForEach-Object { Write-Host -NoNewline "T$_`: "; node src/prim.js "tests/T$_.txt" }

---

## Project Structure
ceng383-prim-app/
├── index.html          # Main entry point
├── README.md           # Project documentation
├── src/
│   ├── prim.js         # Standalone Prim core (Binary MinHeap, lazy deletion, CLI runner)
│   ├── prim-engine.js  # Step-by-step state recorder for visualization
│   ├── app.js          # Navigation, quiz engine (window.renderQuiz), global UI controls
│   ├── content.js      # Stages 1–3 teaching content, campus SVGs, interactive MST builder
│   ├── stage4.js       # Stage 4: Prim's rule vs. wrong-rule counter-example
│   ├── stage5.js       # Stage 5: Interactive Watch Mode, Student Mode, Custom Graph editor
│   ├── stage6.js       # Stage 6: Code walkthrough, pseudocode toggle, complexity analysis
│   └── styles.css      # Styling, responsive layout, and Colorblind Mode palette
└── tests/              # Course test graphs (T1.txt–T10.txt) and custom test cases

---

## AI Tools Used
- **Google Gemini (Gemini 2.5 / 3 series):** Used iteratively for boilerplate code generation, SVG layout refinement, quiz scaffolding, CSS accessibility styling, and debugging.
- All algorithm logic, test outputs, and teaching explanations were manually reviewed, verified against CENG 383 lecture notes, and tested by both team members. No external third-party libraries were used.