(function(global) {
    const PRESETS = [
        {
            name: "Campus Graph (7 vertices - T1)",
            text: [
                "7 11",
                "0 1 4",
                "0 2 3",
                "1 2 5",
                "1 3 6",
                "2 4 7",
                "3 4 2",
                "3 5 9",
                "4 5 8",
                "4 6 10",
                "5 6 1",
                "1 4 11"
            ].join("\n")
        },
        {
            name: "Simple 4-Vertex (n m)",
            text: "4 4\n0 1 1\n0 2 2\n1 3 10\n2 3 3"
        },
        {
            name: "Classic 5-Vertex (n m)",
            text: "5 7\n0 1 2\n0 3 6\n1 2 3\n1 3 8\n1 4 5\n2 4 7\n3 4 9"
        },
        {
            name: "Negative & Zero Weights",
            text: "A B 4\nA C -2\nB C 0\nB D 3\nC D 5"
        },
        {
            name: "Disconnected Graph",
            text: "5 3\n0 1 2\n1 2 4\n3 4 1"
        },
        {
            name: "Single Vertex (1 0)",
            text: "1 0"
        }
    ];

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatKey(val) {
        return val === Infinity ? "∞" : String(val);
    }

    /**
     * Places vertices evenly around a circle.
     */
    function computeCirclePositions(vertices, cx, cy, radius) {
        const positions = {};
        const n = vertices.length;

        if (n === 1) {
            positions[vertices[0]] = { x: cx, y: cy };
            return positions;
        }

        for (let i = 0; i < n; i++) {
            // Start at the top (-90 deg) and move clockwise
            const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
            positions[vertices[i]] = {
                x: cx + radius * Math.cos(angle),
                y: cy + radius * Math.sin(angle)
            };
        }

        return positions;
    }

    /**
     * Finds a weight-badge position along an edge that avoids colliding
     * with already-placed weight badges on crossing edges.
     */
    function findLabelPosition(p1, p2, placedLabels, center) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        const nearCenter = center && Math.hypot(midX - center.x, midY - center.y) < 35 && (Math.abs(dx) < 5 || Math.abs(dy) < 5);

        if (nearCenter) {
            const t = Math.abs(dx) > Math.abs(dy)
                ? (dx < 0 ? 0.72 : 0.28)
                : (dy < 0 ? 0.72 : 0.28);
            return { x: p1.x + dx * t, y: p1.y + dy * t };
        }

        const candidates = [
            { t: 0.5, off: 0 },
            { t: 0.34, off: 0 },
            { t: 0.66, off: 0 },
            { t: 0.5, off: 14 },
            { t: 0.5, off: -14 },
            { t: 0.28, off: 12 },
            { t: 0.72, off: -12 }
        ];

        const minDist = 32;
        let best = null;
        let bestMinDist = -1;

        for (let i = 0; i < candidates.length; i++) {
            const c = candidates[i];
            const x = p1.x + dx * c.t + nx * c.off;
            const y = p1.y + dy * c.t + ny * c.off;

            let nearest = Infinity;
            for (let j = 0; j < placedLabels.length; j++) {
                const d = Math.hypot(x - placedLabels[j].x, y - placedLabels[j].y);
                if (d < nearest) nearest = d;
            }

            if (nearest >= minDist) {
                return { x: x, y: y };
            }
            if (nearest > bestMinDist) {
                bestMinDist = nearest;
                best = { x: x, y: y };
            }
        }

        return best || { x: midX, y: midY };
    }

    /**
     * Builds a sorted priority queue array from unvisited vertices.
     */
    function buildPQ(vertices, visitedSet, key, parent) {
        const pq = [];
        for (let i = 0; i < vertices.length; i++) {
            const v = vertices[i];
            if (!visitedSet.has(v)) {
                pq.push({ vertex: v, key: key[v], parent: parent[v] });
            }
        }
        pq.sort(function(a, b) {
            if (a.key !== b.key) return a.key - b.key;
            return global.PrimEngine.compareVertices(a.vertex, b.vertex);
        });
        return pq;
    }

    /**
     * Creates the initial state for Student Mode.
     */
    function createStudentState(graph, startVertex) {
        const key = {};
        const parent = {};
        graph.vertices.forEach(function(v) {
            key[v] = Infinity;
            parent[v] = null;
        });

        if (graph.vertices.length === 0) {
            return {
                visited: [],
                mstEdges: [],
                totalWeight: 0,
                key: key,
                parent: parent,
                lastEdge: null,
                wrongEdgeId: null,
                done: true,
                feedback: { text: "The graph is empty.", type: "neutral" }
            };
        }

        const start = String(startVertex);
        key[start] = 0;

        const state = {
            visited: [start],
            mstEdges: [],
            totalWeight: 0,
            key: key,
            parent: parent,
            lastEdge: null,
            wrongEdgeId: null,
            done: graph.vertices.length === 1,
            feedback: {
                text: graph.vertices.length === 1
                    ? `Only 1 vertex (${start}). MST is already complete with total weight 0.`
                    : `Started at vertex ${start}. Click the cheapest edge crossing from a visited vertex to an unvisited vertex.`,
                type: graph.vertices.length === 1 ? "correct" : "neutral"
            }
        };

        relaxFromVertex(graph, state, start);
        return state;
    }

    /**
     * Updates key/parent of unvisited neighbors of a newly added vertex.
     */
    function relaxFromVertex(graph, state, u) {
        const visitedSet = new Set(state.visited);
        graph.edges.forEach(function(e) {
            let neighbor = null;
            if (e.u === u && !visitedSet.has(e.v)) neighbor = e.v;
            else if (e.v === u && !visitedSet.has(e.u)) neighbor = e.u;

            if (neighbor !== null && e.weight < state.key[neighbor]) {
                state.key[neighbor] = e.weight;
                state.parent[neighbor] = u;
            }
        });
    }

   /**
     * Builds the SVG string for either Watch Mode or Student Mode.
     * Pass 1 draws all edge lines; Pass 2 draws all weight badges on top
     * so crossing edges never cut through a weight label.
     */
    function buildGraphSVG(graph, view, isStudentMode) {
        const width = 400;
        const height = 340;
        const cx = width / 2;
        const cy = height / 2;
        const radius = graph.vertices.length <= 2 ? 95 : 128;
        const positions = computeCirclePositions(graph.vertices, cx, cy, radius);

        const visitedSet = new Set(view.visited);
        const mstIds = new Set(view.mstEdges.map(function(e) { return e.id; }));
        const frontierIds = new Set(
            global.PrimEngine.getFrontierEdges(graph.edges, visitedSet).map(function(e) { return e.id; })
        );

        let svg = `<svg class="s5-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Interactive graph">`;

        if (graph.vertices.length === 0) {
            svg += `<text x="${cx}" y="${cy}" text-anchor="middle" fill="#64748b" font-size="14">No vertices to display</text>`;
            svg += `</svg>`;
            return svg;
        }

        const clickableClass = isStudentMode ? "s5-edge-clickable" : "";
        const placedLabels = [];

        // Precompute geometry and styling for each edge
        const edgeRenderData = graph.edges.map(function(e) {
            const p1 = positions[e.u];
            const p2 = positions[e.v];
            let stroke = "#cbd5e1";
            let strokeWidth = 3;
            let dash = "";

            if (view.wrongEdgeId && view.wrongEdgeId === e.id) {
                stroke = "#dc2626"; // wrong guess in student mode
                strokeWidth = 5;
            } else if (view.highlightEdge && view.highlightEdge.id === e.id) {
                stroke = "#16a34a"; // newly added or currently relaxed edge
                strokeWidth = 5;
            } else if (mstIds.has(e.id)) {
                stroke = "#2563eb"; // in MST
                strokeWidth = 4;
            } else if (frontierIds.has(e.id)) {
                stroke = "#f59e0b"; // candidate frontier edge
                strokeWidth = 3;
                dash = `stroke-dasharray="6 4"`;
            }

            let labelPos = null;
            if (e.u !== e.v) {
                labelPos = findLabelPosition(p1, p2, placedLabels, { x: cx, y: cy });
                placedLabels.push(labelPos);
            }

            return {
                edge: e,
                p1: p1,
                p2: p2,
                stroke: stroke,
                strokeWidth: strokeWidth,
                dash: dash,
                labelPos: labelPos,
                edgeAttr: isStudentMode ? `data-edge-id="${escapeHtml(e.id)}"` : ""
            };
        });

        // Pass 1: Draw all edge lines (and Student Mode hit areas)
        edgeRenderData.forEach(function(item) {
           const kbdAttr = isStudentMode
                ? `tabindex="0" role="button" aria-label="Edge ${escapeHtml(item.edge.u)} to ${escapeHtml(item.edge.v)}, weight ${item.edge.weight}"`
                : "";
            svg += `<g class="${clickableClass}" ${item.edgeAttr} ${kbdAttr}>`;

            if (item.edge.u === item.edge.v) {
                svg += `<circle cx="${item.p1.x + 22}" cy="${item.p1.y - 22}" r="16" fill="none" stroke="${item.stroke}" stroke-width="${item.strokeWidth}" />`;
            } else {
                if (isStudentMode) {
                    svg += `<line x1="${item.p1.x}" y1="${item.p1.y}" x2="${item.p2.x}" y2="${item.p2.y}" stroke="transparent" stroke-width="18" />`;
                }
                svg += `<line x1="${item.p1.x}" y1="${item.p1.y}" x2="${item.p2.x}" y2="${item.p2.y}" stroke="${item.stroke}" stroke-width="${item.strokeWidth}" ${item.dash} />`;
            }

            svg += `</g>`;
        });

        // Pass 2: Draw all weight badges on top of every edge line
        edgeRenderData.forEach(function(item) {
            svg += `<g class="${clickableClass}" ${item.edgeAttr}>`;

            if (item.edge.u === item.edge.v) {
                svg += `<text x="${item.p1.x + 36}" y="${item.p1.y - 34}" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">${item.edge.weight}</text>`;
            } else {
                svg += `<circle cx="${item.labelPos.x.toFixed(1)}" cy="${item.labelPos.y.toFixed(1)}" r="12" fill="#ffffff" stroke="${item.stroke}" stroke-width="1.5" />`;
                svg += `<text x="${item.labelPos.x.toFixed(1)}" y="${(item.labelPos.y + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f172a">${item.edge.weight}</text>`;
            }

            svg += `</g>`;
        });

        // Pass 3: Draw vertices on top
        graph.vertices.forEach(function(v) {
            const p = positions[v];
            const isVisited = visitedSet.has(v);
            const isActive = view.activeVertex === v;

            let fill = "#ffffff";
            let stroke = "#475569";
            let textColor = "#0f172a";

            if (isActive) {
                fill = "#16a34a";
                stroke = "#15803d";
                textColor = "#ffffff";
            } else if (isVisited) {
                fill = "#2563eb";
                stroke = "#1d4ed8";
                textColor = "#ffffff";
            }

            svg += `<circle cx="${p.x}" cy="${p.y}" r="18" fill="${fill}" stroke="${stroke}" stroke-width="3" />`;
            svg += `<text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="13" font-weight="bold" fill="${textColor}">${escapeHtml(v)}</text>`;
        });

        svg += `</svg>`;
        return svg;
    }
    function render(container) {
        let graph = null;
        let startVertex = null;
        let mode = "watch"; // "watch" | "student"
        let primResult = null;
        let currentStep = 0;
        let studentState = null;
        const pseudocode = global.PrimEngine.PSEUDOCODE || [];

        container.innerHTML = `
      <h2>Stage 5: Step-by-Step Prim</h2>
      <p>Choose a preset or paste your own graph in <code>n m</code> or <code>U V weight</code> format. Switch between <strong>Watch Mode</strong> to step through Prim's algorithm and <strong>Student Mode</strong> to pick the edges yourself.</p>

      <div class="s5-setup">
        <div class="s5-setup-row">
          <label>
            <strong>Preset:</strong>
            <select id="s5-preset" class="s5-select">
              ${PRESETS.map(function(p, i) {
            return `<option value="${i}">${escapeHtml(p.name)}</option>`;
        }).join("")}
            </select>
          </label>
          <label>
            <strong>Start Vertex:</strong>
            <select id="s5-start" class="s5-select"></select>
          </label>
          <button id="s5-apply" class="check-btn">Apply</button>
        </div>
        <textarea id="s5-input" class="s5-textarea" rows="5" spellcheck="false"></textarea>
        <div id="s5-errors" class="s5-errors"></div>
      </div>

      <div class="s5-mode-bar">
        <button id="s5-mode-watch" class="menu-btn active">Watch Mode</button>
        <button id="s5-mode-student" class="menu-btn">Student Mode</button>
      </div>

      <div id="s5-controls" class="step-controls"></div>

      <div class="s5-workspace">
        <div class="s5-graph-panel">
          <div id="s5-svg-wrap"></div>
          <p class="svg-legend">
            <span class="dot dot-green"></span> Current / added &nbsp;
            <span class="dot dot-blue"></span> In MST &nbsp;
            <span class="dot dot-orange"></span> Frontier edge
          </p>
          <div id="s5-message" class="s5-message"></div>
        </div>

        <div class="s5-data-panel">
          <div class="s5-total-box">
            Total Weight: <strong id="s5-total">0</strong>
          </div>

          <h3>key / parent Table</h3>
          <table class="s5-table">
            <thead>
              <tr>
                <th>Vertex</th>
                <th>key</th>
                <th>parent</th>
                <th>Visited</th>
              </tr>
            </thead>
            <tbody id="s5-kp-body"></tbody>
          </table>

          <h3>Priority Queue (sorted by key)</h3>
          <ul id="s5-pq-list" class="s5-pq-list"></ul>
        </div>
      </div>

      <section id="s5-code-panel" class="s5-code-panel">
        <div class="s5-code-header">
          <h3>Prim's Algorithm (Active Line)</h3>
          <span id="s5-code-line-badge" class="s5-code-badge">Line —</span>
        </div>
        <div id="s5-code-box" class="s6-code-box s5-code-box"></div>
      </section>
    `;

        const presetEl = container.querySelector("#s5-preset");
        const startEl = container.querySelector("#s5-start");
        const inputEl = container.querySelector("#s5-input");
        const applyBtn = container.querySelector("#s5-apply");
        const errorsEl = container.querySelector("#s5-errors");
        const watchBtn = container.querySelector("#s5-mode-watch");
        const studentBtn = container.querySelector("#s5-mode-student");
        const controlsEl = container.querySelector("#s5-controls");
        const svgWrap = container.querySelector("#s5-svg-wrap");
        const messageEl = container.querySelector("#s5-message");
        const totalEl = container.querySelector("#s5-total");
        const kpBody = container.querySelector("#s5-kp-body");
        const pqList = container.querySelector("#s5-pq-list");
        const codePanelEl = container.querySelector("#s5-code-panel");
        const codeBoxEl = container.querySelector("#s5-code-box");
        const codeBadgeEl = container.querySelector("#s5-code-line-badge");

        function updateCodePanel(activeLine) {
            codeBadgeEl.textContent = activeLine ? `Line ${activeLine}` : "Line —";
            codeBoxEl.innerHTML = pseudocode
                .map(function(line, idx) {
                    const lineNumber = idx + 1;
                    const isActive = lineNumber === activeLine;
                    return `
            <div class="s6-code-line ${isActive ? "active" : ""}">
              <span class="s6-ln">${lineNumber}</span>
              <span class="s6-lt">${escapeHtml(line)}</span>
            </div>
          `;
                })
                .join("");
        }

        function populateStartSelector(vertices, preferred) {
            startEl.innerHTML = "";
            if (vertices.length === 0) {
                const opt = document.createElement("option");
                opt.value = "";
                opt.textContent = "—";
                startEl.appendChild(opt);
                return null;
            }

            vertices.forEach(function(v) {
                const opt = document.createElement("option");
                opt.value = v;
                opt.textContent = v;
                startEl.appendChild(opt);
            });

            const chosen = preferred && vertices.includes(preferred) ? preferred : vertices[0];
            startEl.value = chosen;
            return chosen;
        }

        function applyGraph() {
            const parsed = global.PrimEngine.parseGraph(inputEl.value);

            if (parsed.errors.length > 0) {
                errorsEl.innerHTML = parsed.errors.map(escapeHtml).join("<br>");
                return;
            }
            errorsEl.textContent = "";

            graph = parsed;
            startVertex = populateStartSelector(graph.vertices, startEl.value);
            primResult = global.PrimEngine.runPrim(graph, startVertex);
            currentStep = 0;
            studentState = createStudentState(graph, startVertex);
            updateView();
        }

        function handleStudentEdgeClick(edgeId) {
            if (!studentState || studentState.done) return;

            const edge = graph.edges.find(function(e) { return e.id === edgeId; });
            if (!edge) return;

            const check = global.PrimEngine.validateUserEdge(
                graph,
                studentState.visited,
                edge.u,
                edge.v
            );

            if (!check.valid) {
                studentState.wrongEdgeId = edge.id;
                studentState.feedback = { text: check.reason, type: "wrong" };
                updateView();
                return;
            }

            // Valid choice
            const visitedSet = new Set(studentState.visited);
            const chosen = check.edge;
            const newVertex = visitedSet.has(chosen.u) ? chosen.v : chosen.u;

            studentState.visited.push(newVertex);
            studentState.mstEdges.push(chosen);
            studentState.totalWeight += chosen.weight;
            studentState.lastEdge = chosen;
            studentState.wrongEdgeId = null;

            relaxFromVertex(graph, studentState, newVertex);

            if (studentState.visited.length === graph.vertices.length) {
                studentState.done = true;
                studentState.feedback = {
                    text: `${check.reason} Done! Total weight = ${studentState.totalWeight}.`,
                    type: "correct"
                };
            } else {
                // Handle disconnected graphs: if no frontier edges remain, start next component
                const frontier = global.PrimEngine.getFrontierEdges(
                    graph.edges,
                    new Set(studentState.visited)
                );
                if (frontier.length === 0) {
                    const nextStart = graph.vertices.find(function(v) {
                        return !studentState.visited.includes(v);
                    });
                    studentState.visited.push(nextStart);
                    studentState.key[nextStart] = 0;
                    relaxFromVertex(graph, studentState, nextStart);

                    if (studentState.visited.length === graph.vertices.length) {
                        studentState.done = true;
                        studentState.feedback = {
                            text: `${check.reason} Graph is disconnected—jumped to isolated vertex ${nextStart}. Finished! Total weight = ${studentState.totalWeight}.`,
                            type: "correct"
                        };
                    } else {
                        studentState.feedback = {
                            text: `${check.reason} Graph is disconnected—no frontier edges left, so jumped to vertex ${nextStart} for the next component.`,
                            type: "correct"
                        };
                    }
                } else {
                    studentState.feedback = { text: check.reason, type: "correct" };
                }
            }

            updateView();
        }

        function updateTables(vertices, visitedList, key, parent, pq) {
            const visitedSet = new Set(visitedList);

            kpBody.innerHTML = vertices
                .map(function(v) {
                    const isVisited = visitedSet.has(v);
                    return `
            <tr class="${isVisited ? "s5-row-visited" : ""}">
              <td><strong>${escapeHtml(v)}</strong></td>
              <td>${formatKey(key[v])}</td>
              <td>${parent[v] === null ? "null" : escapeHtml(parent[v])}</td>
              <td>${isVisited ? "Yes" : "No"}</td>
            </tr>
          `;
                })
                .join("");

            if (pq.length === 0) {
                pqList.innerHTML = `<li class="s5-pq-empty">Empty</li>`;
            } else {
                pqList.innerHTML = pq
                    .map(function(item) {
                        return `<li><strong>${escapeHtml(item.vertex)}</strong> (key: ${formatKey(item.key)})</li>`;
                    })
                    .join("");
            }
        }

        function updateView() {
            watchBtn.classList.toggle("active", mode === "watch");
            studentBtn.classList.toggle("active", mode === "student");

            if (mode === "watch") {
                codePanelEl.style.display = "block";
                const steps = primResult ? primResult.steps : [];
                const maxStep = Math.max(0, steps.length - 1);
                const step = steps[currentStep];

                controlsEl.innerHTML = `
          <button id="s5-prev" class="nav-btn" ${currentStep === 0 ? "disabled" : ""}>Previous Step</button>
          <span class="stage-indicator">Step ${steps.length ? currentStep + 1 : 0} of ${steps.length}</span>
          <button id="s5-next" class="nav-btn" ${currentStep >= maxStep ? "disabled" : ""}>Next Step</button>
          <button id="s5-reset" class="menu-btn">Reset</button>
        `;

                controlsEl.querySelector("#s5-prev").addEventListener("click", function() {
                    if (currentStep > 0) {
                        currentStep -= 1;
                        updateView();
                    }
                });
                controlsEl.querySelector("#s5-next").addEventListener("click", function() {
                    if (currentStep < maxStep) {
                        currentStep += 1;
                        updateView();
                    }
                });
                controlsEl.querySelector("#s5-reset").addEventListener("click", function() {
                    currentStep = 0;
                    updateView();
                });

                if (!step) {
                    svgWrap.innerHTML = buildGraphSVG(graph, { visited: [], mstEdges: [] }, false);
                    totalEl.textContent = "0";
                    messageEl.textContent = "Enter a graph and click Apply.";
                    messageEl.className = "s5-message";
                    kpBody.innerHTML = "";
                    pqList.innerHTML = `<li class="s5-pq-empty">Empty</li>`;
                    updateCodePanel(null);
                    return;
                }

                svgWrap.innerHTML = buildGraphSVG(
                    graph,
                    {
                        visited: step.visited,
                        mstEdges: step.mstEdges,
                        highlightEdge: step.chosenEdge,
                        activeVertex: step.activeVertex
                    },
                    false
                );

                totalEl.textContent = step.totalWeight;
                messageEl.textContent = step.message;
                messageEl.className = "s5-message";
                updateTables(graph.vertices, step.visited, step.key, step.parent, step.priorityQueue);
                updateCodePanel(step.pseudocodeLine);
            } else {
                // Student Mode
                codePanelEl.style.display = "none";
                controlsEl.innerHTML = `
          <span class="stage-indicator">Click edges on the graph to build the MST</span>
          <button id="s5-student-reset" class="menu-btn">Reset</button>
        `;

                controlsEl.querySelector("#s5-student-reset").addEventListener("click", function() {
                    studentState = createStudentState(graph, startVertex);
                    updateView();
                });

                const pq = buildPQ(
                    graph.vertices,
                    new Set(studentState.visited),
                    studentState.key,
                    studentState.parent
                );

                svgWrap.innerHTML = buildGraphSVG(
                    graph,
                    {
                        visited: studentState.visited,
                        mstEdges: studentState.mstEdges,
                        highlightEdge: studentState.lastEdge,
                        wrongEdgeId: studentState.wrongEdgeId,
                        activeVertex: null
                    },
                    true
                );

                totalEl.textContent = studentState.totalWeight;
                messageEl.textContent = studentState.feedback.text;
                messageEl.className = "s5-message " + studentState.feedback.type;
                updateTables(graph.vertices, studentState.visited, studentState.key, studentState.parent, pq);
            }
        }

       // Event delegation for clicking edges in Student Mode
        svgWrap.addEventListener("click", function(event) {
            if (mode !== "student") return;
            const edgeGroup = event.target.closest("[data-edge-id]");
            if (!edgeGroup) return;
            handleStudentEdgeClick(edgeGroup.dataset.edgeId);
        });

        // Keyboard support for Student Mode (Tab + Enter / Space)
        svgWrap.addEventListener("keydown", function(event) {
            if (mode !== "student") return;
            if (event.key !== "Enter" && event.key !== " ") return;
            const edgeGroup = event.target.closest("[data-edge-id]");
            if (!edgeGroup) return;
            event.preventDefault();
            handleStudentEdgeClick(edgeGroup.dataset.edgeId);
        });

        presetEl.addEventListener("change", function() {
            const preset = PRESETS[Number(presetEl.value)];
            inputEl.value = preset.text;
            startEl.value = "";
            applyGraph();
        });

        applyBtn.addEventListener("click", applyGraph);
        startEl.addEventListener("change", applyGraph);

        watchBtn.addEventListener("click", function() {
            mode = "watch";
            updateView();
        });

        studentBtn.addEventListener("click", function() {
            mode = "student";
            updateView();
        });

        // Load first preset on open
        inputEl.value = PRESETS[0].text;
        applyGraph();
    }

    global.Stage5 = { render: render };
})(window);