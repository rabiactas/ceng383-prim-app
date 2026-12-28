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

    const QUIZ = {
        question: "Why did the wrong rule end up with a heavier spanning tree (14 instead of 6)?",
        options: [
            "It started from vertex 0 instead of the heaviest vertex",
            "It only checked edges touching the most recently added vertex instead of the whole visited tree",
            "It allowed cycles in the spanning tree",
            "It ignored edge weights completely"
        ],
        correctIndex: 1,
        explanation: "Prim's algorithm always considers every edge crossing from any visited vertex to any unvisited vertex. Checking only the last vertex missed the cheaper edge (0 - 2) with weight 2."
    };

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
            "Prim's algorithm grows a Minimum Spanning Tree one vertex at a time. At every step, it looks at ALL edges connecting any already-visited vertex to any unvisited vertex, and picks the single cheapest one.";
        container.appendChild(intro1);

        const intro2 = document.createElement("p");
        intro2.textContent =
            "A common mistake is to only check the cheapest unvisited neighbor of the last added vertex. Step through the counter-example below (starting at vertex 0) to see where that shortcut goes wrong.";
        container.appendChild(intro2);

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

        // Quiz section
        const quizSection = document.createElement("section");
        quizSection.className = "quiz-section";
        quizSection.innerHTML = `
      <h3>Quick Check</h3>
      <div class="quiz-card">
        <p class="quiz-question">1. ${QUIZ.question}</p>
        ${QUIZ.options
                .map(function(opt, idx) {
                    return `<label class="quiz-option"><input type="radio" name="s4-q" value="${idx}" /> ${opt}</label>`;
                })
                .join("")}
        <button id="s4-check" class="check-btn">Check Answer</button>
        <p id="s4-feedback" class="feedback"></p>
      </div>
    `;
        container.appendChild(quizSection);

        // Wire up quiz
        const checkBtn = container.querySelector("#s4-check");
        const feedback = container.querySelector("#s4-feedback");
        checkBtn.addEventListener("click", function() {
            const selected = container.querySelector('input[name="s4-q"]:checked');
            if (!selected) {
                feedback.textContent = "Please select an option first.";
                feedback.className = "feedback wrong";
                return;
            }
            if (Number(selected.value) === QUIZ.correctIndex) {
                feedback.textContent = "Correct! " + QUIZ.explanation;
                feedback.className = "feedback correct";
            } else {
                feedback.textContent = "Not quite. " + QUIZ.explanation;
                feedback.className = "feedback wrong";
            }
        });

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