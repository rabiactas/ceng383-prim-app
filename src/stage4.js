(function(global) {
    const GRAPH_TEXT = [
        "4 4",
        "0 1 1",
        "0 2 2",
        "1 3 10",
        "2 3 3"
    ].join("\n");

    const POSITIONS = {
        "0": { x: 60, y: 110 },
        "1": { x: 160, y: 45 },
        "2": { x: 160, y: 175 },
        "3": { x: 260, y: 110 }
    };

    const QUIZZES = [
        {
            question: "At each step of Prim's algorithm, which edges are considered as candidates to add next?",
            options: [
                "Only edges touching the most recently added vertex",
                "Any edge in the graph, even if both endpoints are already in the tree",
                "Every edge that connects any vertex already in the tree to any vertex outside the tree",
                "Only edges directly connected to the starting vertex"
            ],
            correctIndex: 2,
            optionFeedback: [
                "Looking only at the last added vertex is the tempting shortcut that fails in the counter-example on the left.",
                "Adding an edge between two vertices already in the tree would create a cycle, which is not allowed in a spanning tree.",
                "Prim's algorithm always checks every edge crossing from the entire visited tree to an unvisited vertex, and picks the single cheapest one.",
                "Once new vertices join the tree, edges leaving those vertices also become valid candidates—not just edges from the start vertex."
            ]
        },
        {
            question: "In the counter-example above, why did the wrong rule end up with a total weight of 14 instead of 6?",
            options: [
                "At Step 2, looking only from vertex 1 forced it to pick edge (1 - 3) with weight 10, missing the cheaper edge (0 - 2) with weight 2",
                "It created a closed cycle between vertices 0, 1, and 2",
                "It started from vertex 0 instead of starting from vertex 3",
                "It ignored edge weights and picked edges in random order"
            ],
            correctIndex: 0,
            optionFeedback: [
                "Because vertex 0 was no longer the most recently added vertex, the wrong rule ignored edge (0 - 2) and got trapped into taking the expensive weight-10 edge.",
                "Both rules built valid spanning trees with 3 edges and no cycles—the wrong rule simply built a much more expensive one.",
                "Prim's algorithm also started from vertex 0 and still found the cheapest spanning tree with total weight 6.",
                "The wrong rule did check edge weights, but restricting its view to only the last vertex hid a much cheaper option."
            ]
        },
        {
            question: "Why does Prim's rule never accidentally create a cycle while growing the tree?",
            options: [
                "Because it deletes the heaviest edge from the graph before starting",
                "Because it only works on graphs that contain no cycles to begin with",
                "Because it stops as soon as it sees two edges with the same weight",
                "Because every edge it adds connects one vertex already in the tree to one vertex that has not been visited yet"
            ],
            correctIndex: 3,
            optionFeedback: [
                "Prim's algorithm never removes edges from the graph ahead of time; it simply chooses which edges to include.",
                "The counter-example itself contains a cycle (0–1–3–2–0), and Prim's algorithm handles it cleanly.",
                "Equal weights do not stop Prim's algorithm—it simply picks one of the tied cheapest edges and keeps going.",
                "A cycle can only form if you connect two vertices that are already in the tree. Always reaching a brand-new unvisited vertex guarantees no cycles."
            ]
        }
    ];

    /**
     * Wrong greedy rule: only look at the cheapest edge leaving
     * the MOST RECENTLY added vertex to an unvisited vertex.
     */
    function runWrongRule(graph, startVertex) {
        const start = String(startVertex);
        const visited = new Set([start]);
        const treeEdges = [];
        let totalWeight = 0;
        let current = start;

        const steps = [
            {
                visited: [start],
                current: start,
                edges: [],
                chosenEdge: null,
                totalWeight: 0,
                message: `Start at vertex ${start}.`
            }
        ];

        while (visited.size < graph.vertices.length) {
            // Only check edges touching the last added vertex
            const candidates = graph.edges.filter(function(e) {
                return (e.u === current && !visited.has(e.v)) ||
                    (e.v === current && !visited.has(e.u));
            });

            if (candidates.length === 0) {
                steps.push({
                    visited: Array.from(visited),
                    current: current,
                    edges: treeEdges.slice(),
                    chosenEdge: null,
                    totalWeight: totalWeight,
                    message: `Stuck! Vertex ${current} has no unvisited neighbors.`
                });
                break;
            }

            let best = candidates[0];
            for (let i = 1; i < candidates.length; i++) {
                if (candidates[i].weight < best.weight) {
                    best = candidates[i];
                }
            }

            const next = best.u === current ? best.v : best.u;
            visited.add(next);
            treeEdges.push(best);
            totalWeight += best.weight;
            current = next;

            steps.push({
                visited: Array.from(visited),
                current: current,
                edges: treeEdges.slice(),
                chosenEdge: best,
                totalWeight: totalWeight,
                message: `From last vertex only, pick (${best.u} - ${best.v}) with weight ${best.weight}. Total = ${totalWeight}.`
            });
        }

        return steps;
    }

    /**
     * Runs PrimEngine.runPrim and keeps only the start step and add-edge steps
     * so it stays aligned with the wrong rule step by step.
     */
    function getPrimAlignedSteps(graph, startVertex) {
        const result = global.PrimEngine.runPrim(graph, startVertex);
        return result.steps
            .filter(function(s) {
                return s.action === "extract-start" || s.action === "add-edge";
            })
            .map(function(s) {
                return {
                    visited: s.visited,
                    edges: s.mstEdges,
                    chosenEdge: s.chosenEdge,
                    totalWeight: s.totalWeight,
                    message: s.chosenEdge
                        ? `From entire visited tree, pick (${s.chosenEdge.u} - ${s.chosenEdge.v}) with weight ${s.chosenEdge.weight}. Total = ${s.totalWeight}.`
                        : `Start at vertex ${startVertex}.`
                };
            });
    }

    function sameEdge(a, b) {
        if (!a || !b) return false;
        return a.id === b.id;
    }

    /**
     * Builds a simple SVG string showing the graph at a given step.
     */
    function buildGraphSVG(graph, step, highlightCurrent) {
        const visitedSet = new Set(step.visited);
        const chosenIds = new Set(step.edges.map(function(e) { return e.id; }));
        let svg = `<svg class="graph-svg" viewBox="0 0 320 220" role="img" aria-label="Graph visualization">`;

        // Draw edges
        graph.edges.forEach(function(e) {
            const p1 = POSITIONS[e.u];
            const p2 = POSITIONS[e.v];
            let stroke = "#cbd5e1";
            let width = 3;

            if (step.chosenEdge && step.chosenEdge.id === e.id) {
                stroke = "#16a34a"; // newly added edge
                width = 5;
            } else if (chosenIds.has(e.id)) {
                stroke = "#2563eb"; // previously added edge
                width = 4;
            }

            svg += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${width}" />`;

            // Weight label at midpoint
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            svg += `<circle cx="${mx}" cy="${my}" r="11" fill="#ffffff" stroke="${stroke}" stroke-width="1.5" />`;
            svg += `<text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">${e.weight}</text>`;
        });

        // Draw vertices
        graph.vertices.forEach(function(v) {
            const p = POSITIONS[v];
            const isVisited = visitedSet.has(v);
            const isCurrent = highlightCurrent && step.current === v;

            let fill = "#ffffff";
            let stroke = "#475569";
            let textColor = "#0f172a";

            if (isCurrent) {
                fill = "#f59e0b";
                stroke = "#b45309";
                textColor = "#ffffff";
            } else if (isVisited) {
                fill = "#2563eb";
                stroke = "#1d4ed8";
                textColor = "#ffffff";
            }

            svg += `<circle cx="${p.x}" cy="${p.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="3" />`;
            svg += `<text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="14" font-weight="bold" fill="${textColor}">${v}</text>`;
        });

        svg += `</svg>`;
        return svg;
    }

    function render(container) {
        const graph = global.PrimEngine.parseGraph(GRAPH_TEXT);
        const wrongSteps = runWrongRule(graph, 0);
        const primSteps = getPrimAlignedSteps(graph, 0);
        const maxStep = Math.max(wrongSteps.length, primSteps.length) - 1;
        let currentStep = 0;

        container.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = "Stage 4: Prim's Logic & Counter-Example";
        container.appendChild(heading);

        const intro1 = document.createElement("p");
        intro1.textContent =
            "In Stage 3, you saw how quickly guessing a Minimum Spanning Tree by eye becomes difficult as a network grows. Prim's algorithm replaces guessing with one simple, repeatable rule: pick any starting vertex, and grow a single connected tree one vertex at a time until every vertex is included.";
        container.appendChild(intro1);

        const intro2 = document.createElement("p");
        intro2.textContent =
            "At every step, Prim's rule looks at ALL edges that leave the entire visited tree to reach an unvisited vertex, and adds the single cheapest one. Because every new edge always connects an inside vertex to a brand-new outside vertex, the tree keeps expanding without ever forming a cycle.";
        container.appendChild(intro2);

        const intro3 = document.createElement("p");
        intro3.textContent =
            "A very tempting mistake is to save effort by only checking edges leaving the most recently added vertex—like walking to your nearest unvisited neighbor. Step through the 4-vertex counter-example below (starting at vertex 0) to see how that shortcut misses a cheaper connection from an earlier vertex and ends up costing 14 instead of 6.";
        container.appendChild(intro3);

        // Controls
        const controls = document.createElement("div");
        controls.className = "step-controls";
        controls.innerHTML = `
      <button id="s4-prev" class="nav-btn">Previous Step</button>
      <span id="s4-counter" class="stage-indicator"></span>
      <button id="s4-next" class="nav-btn">Next Step</button>
      <button id="s4-reset" class="menu-btn">Reset</button>
    `;
        container.appendChild(controls);

        // Side-by-side comparison container
        const grid = document.createElement("div");
        grid.className = "compare-grid";
        grid.innerHTML = `
      <div class="compare-card wrong-card">
        <h3>Wrong Rule (Last Vertex Only)</h3>
        <div id="s4-wrong-svg"></div>
        <p class="total-badge">Total Weight: <strong id="s4-wrong-total">0</strong></p>
        <p id="s4-wrong-msg" class="step-msg"></p>
      </div>
      <div class="compare-card prim-card">
        <h3>Prim's Rule (Whole Visited Tree)</h3>
        <div id="s4-prim-svg"></div>
        <p class="total-badge">Total Weight: <strong id="s4-prim-total">0</strong></p>
        <p id="s4-prim-msg" class="step-msg"></p>
      </div>
    `;
        container.appendChild(grid);

        // Small legend
        const legend = document.createElement("p");
        legend.className = "svg-legend";
        legend.innerHTML =
            `<span class="dot dot-green"></span> Added this step &nbsp;&nbsp;` +
            `<span class="dot dot-blue"></span> Already in tree &nbsp;&nbsp;` +
            `<span class="dot dot-orange"></span> Last added vertex (wrong rule)`;
        container.appendChild(legend);

        // Split / summary note
        const note = document.createElement("div");
        note.id = "s4-note";
        note.className = "split-note";
        container.appendChild(note);

        // Reusable paginated Quick Check quiz from app.js
        if (typeof global.renderQuiz === "function") {
            global.renderQuiz(container, QUIZZES, "stage-4");
        }

        // Wire up step controls
        const prevBtn = container.querySelector("#s4-prev");
        const nextBtn = container.querySelector("#s4-next");
        const resetBtn = container.querySelector("#s4-reset");
        const counterEl = container.querySelector("#s4-counter");

        function updateView() {
            const wStep = wrongSteps[Math.min(currentStep, wrongSteps.length - 1)];
            const pStep = primSteps[Math.min(currentStep, primSteps.length - 1)];

            container.querySelector("#s4-wrong-svg").innerHTML = buildGraphSVG(graph, wStep, true);
            container.querySelector("#s4-prim-svg").innerHTML = buildGraphSVG(graph, pStep, false);

            container.querySelector("#s4-wrong-total").textContent = wStep.totalWeight;
            container.querySelector("#s4-prim-total").textContent = pStep.totalWeight;

            container.querySelector("#s4-wrong-msg").textContent = wStep.message;
            container.querySelector("#s4-prim-msg").textContent = pStep.message;

            counterEl.textContent = `Step ${currentStep} of ${maxStep}`;
            prevBtn.disabled = currentStep === 0;
            nextBtn.disabled = currentStep === maxStep;

            if (currentStep === 0) {
                note.textContent = "Both algorithms start at vertex 0 with no edges chosen yet.";
                note.className = "split-note";
            } else if (wStep.chosenEdge && pStep.chosenEdge && !sameEdge(wStep.chosenEdge, pStep.chosenEdge)) {
                note.textContent =
                    `Split at Step ${currentStep}! The wrong rule chose (${wStep.chosenEdge.u} - ${wStep.chosenEdge.v}) with weight ${wStep.chosenEdge.weight}, ` +
                    `while Prim's rule chose (${pStep.chosenEdge.u} - ${pStep.chosenEdge.v}) with weight ${pStep.chosenEdge.weight}.`;
                note.className = "split-note highlight";
            } else if (currentStep === maxStep) {
                note.textContent =
                    `Finished! Wrong rule total: ${wStep.totalWeight}. Prim's MST total: ${pStep.totalWeight} (saved ${wStep.totalWeight - pStep.totalWeight}).`;
                note.className = "split-note highlight";
            } else {
                note.textContent = "So far, both algorithms made the exact same choice.";
                note.className = "split-note";
            }
        }

        prevBtn.addEventListener("click", function() {
            if (currentStep > 0) {
                currentStep -= 1;
                updateView();
            }
        });

        nextBtn.addEventListener("click", function() {
            if (currentStep < maxStep) {
                currentStep += 1;
                updateView();
            }
        });

        resetBtn.addEventListener("click", function() {
            currentStep = 0;
            updateView();
        });

        updateView();
    }

    global.Stage4 = { render: render };
})(window);