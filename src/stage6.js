(function(global) {
    const EXAMPLE_GRAPH_TEXT = [
        "4 4",
        "0 1 2",
        "0 2 4",
        "1 2 1",
        "2 3 3"
    ].join("\n");

    const PRIM_JS_CODE = [
        "function primMST(n, adj) {",
        "    if (n === 0) {",
        "        return { totalWeight: 0, edgeCount: 0, connected: true };",
        "    }",
        "    const visited = new Uint8Array(n);",
        "    const minEdge = new Float64Array(n).fill(Infinity);",
        "    const pq = new MinHeap();",
        "    let totalWeight = 0, edgeCount = 0, components = 0;",
        "",
        "    for (let start = 0; start < n; start++) {",
        "        if (visited[start]) continue;",
        "        components++;",
        "        minEdge[start] = 0;",
        "        pq.push(start, 0);",
        "        let firstInComponent = true;",
        "",
        "        while (pq.size > 0) {",
        "            const { node: u, weight } = pq.pop();",
        "            if (visited[u]) continue; // skip stale entry",
        "            visited[u] = 1;",
        "            totalWeight += weight;",
        "            if (firstInComponent) {",
        "                firstInComponent = false;",
        "            } else {",
        "                edgeCount++;",
        "            }",
        "            for (let i = 0; i < adj[u].length; i++) {",
        "                const { to: v, weight: w } = adj[u][i];",
        "                if (!visited[v] && w < minEdge[v]) {",
        "                    minEdge[v] = w;",
        "                    pq.push(v, w);",
        "                }",
        "            }",
        "        }",
        "    }",
        "    return { totalWeight, edgeCount, connected: components === 1 };",
        "}"
    ];

    // Maps each PrimEngine step action to the matching 1-based line(s) in PRIM_JS_CODE
    const ACTION_TO_JS_LINES = {
        "init": [5, 6, 7, 13, 14],
        "extract-start": [18, 19, 20, 22, 23],
        "add-edge": [18, 19, 20, 21, 25],
        "new-component": [10, 12, 13, 14, 15],
        "relax": [27, 29, 30, 31],
        "done": [36]
    };

    const QUIZZES = [
        {
            question: "Why does our prim.js implementation store (key, vertex) pairs in a binary min-heap priority queue instead of scanning every vertex each step?",
            options: [
                "Because a priority queue automatically removes all cycles from the input file before Prim starts",
                "Because it lets the program quickly pull out the outside vertex with the smallest key in O(log V) time, keeping large graphs fast",
                "Because JavaScript arrays cannot store numbers like Infinity or negative weights",
                "Because a priority queue guarantees that every graph has only one unique MST"
            ],
            correctIndex: 1,
            optionFeedback: [
                "The priority queue does not edit the input graph; cycle avoidance comes from only adding edges to unvisited vertices.",
                "Scanning all vertices every step takes O(V²) time, which is too slow for huge graphs. A binary min-heap brings the total time down to O((V + E) log V).",
                "Standard JavaScript arrays and typed arrays like Float64Array handle Infinity and negative weights with no problem.",
                "A graph with tied edge weights can still have multiple valid MSTs regardless of which data structure you use."
            ]
        },
        {
            question: "In primMST (src/prim.js), why do we write 'if (visited[u]) continue;' right after popping (u, weight) from the priority queue?",
            options: [
                "To skip the starting vertex so it is never added to the tree",
                "To stop the entire program as soon as the first edge is added",
                "Because negative edge weights are not allowed in Prim's algorithm",
                "To ignore outdated (stale) entries left in the heap after a cheaper edge to vertex u was pushed and processed earlier"
            ],
            correctIndex: 3,
            optionFeedback: [
                "The starting vertex has visited[start] === 0 when it is popped, so it is added normally—not skipped.",
                "'continue' only skips the current loop iteration and moves to the next item in the heap; it does not stop the algorithm.",
                "Prim's algorithm handles negative weights cleanly; this check is about duplicate heap entries, not negative numbers.",
                "When we find a cheaper edge to v, prim.js pushes a new (v, w) pair without deleting the older, heavier copy. Once the cheaper copy marks visited[u] = 1, any older copy is safely skipped."
            ]
        },
        {
            question: "In primMST (src/prim.js), what is the job of the outer 'for (let start = 0; start < n; start++)' loop?",
            options: [
                "If the graph is disconnected, it starts a new tree from each remaining unvisited vertex so the program builds a Minimum Spanning Forest",
                "It runs Prim's algorithm n times from scratch and picks the heaviest result",
                "It sorts the adjacency list in descending order of edge weight",
                "It counts how many cycles exist inside the graph"
            ],
            correctIndex: 0,
            optionFeedback: [
                "For a connected graph, the first iteration visits every vertex and the rest are skipped. If the graph has multiple components, the outer loop starts a fresh MST for each component.",
                "Vertices already marked visited[start] are skipped immediately with 'continue', so each vertex is only processed once.",
                "The outer loop does not sort adjacency lists; it only ensures every connected component gets a starting vertex.",
                "Prim's algorithm never counts cycles—it avoids them by only adding edges to unvisited vertices."
            ]
        }
    ];

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatPQ(pq) {
        if (!pq || pq.length === 0) return "empty";
        return pq
            .map(function(item) {
                const k = item.key === Infinity ? "∞" : item.key;
                return `(${k}, ${item.vertex})`;
            })
            .join(", ");
    }

    function render(container) {
        const graph = global.PrimEngine.parseGraph(EXAMPLE_GRAPH_TEXT);
        const result = global.PrimEngine.runPrim(graph, 0);
        const steps = result.steps;
        const pseudocode = global.PrimEngine.PSEUDOCODE;
        const maxStep = Math.max(0, steps.length - 1);
        let currentStep = 0;
        let codeView = "js"; // "js" | "pseudo"

        container.innerHTML = `
      <h2>Stage 6: From Idea to Program</h2>
      <p>In Stage 5, you watched Prim's algorithm pick the cheapest outside vertex at every step. To turn that idea into fast code (<code>src/prim.js</code>), we need a quick way to find the smallest <code>key</code> without scanning every vertex in the graph over and over.</p>
      <p>We solve this with a <strong>priority queue</strong> (a binary min-heap called <code>MinHeap</code>) that stores <strong>(key, vertex)</strong> pairs and always pops the pair with the smallest key first. Whenever a newly added vertex offers a cheaper edge to an outside neighbor <code>v</code>, we update <code>minEdge[v]</code> and push the new, cheaper pair into the queue.</p>
      <p>Instead of searching inside the heap to edit an older entry (<code>decrease-key</code>), <code>src/prim.js</code> simply leaves the old copy behind. The cheaper copy always comes out first and marks <code>visited[u] = 1</code>. When an older <strong>stale entry</strong> eventually pops out, <code>if (visited[u]) continue;</code> skips it in constant time.</p>

      <section class="s6-section">
        <div class="s6-code-header">
          <h3>Step-by-Step Code Link</h3>
          <div class="s6-view-toggle">
            <button id="s6-view-js" type="button" class="menu-btn active">prim.js Code</button>
            <button id="s6-view-pseudo" type="button" class="menu-btn">Pseudocode</button>
          </div>
        </div>
        <p class="s6-sub">Trace graph: <code>0-1 (2), 0-2 (4), 1-2 (1), 2-3 (3)</code> starting at vertex <code>0</code>.</p>

        <div class="step-controls">
          <button id="s6-prev" type="button" class="nav-btn">Previous Step</button>
          <span id="s6-counter" class="stage-indicator"></span>
          <button id="s6-next" type="button" class="nav-btn">Next Step</button>
          <button id="s6-reset" type="button" class="menu-btn">Reset</button>
        </div>

        <div class="s6-stepper-grid">
          <div id="s6-code" class="s6-code-box"></div>
          <div class="s6-state-box">
            <p class="s6-step-label">Active Line(s): <strong id="s6-line-num">1</strong></p>
            <p id="s6-msg" class="s6-msg"></p>
            <ul class="s6-meta-list">
              <li><strong>Visited:</strong> <span id="s6-visited"></span></li>
              <li><strong>Total Weight:</strong> <span id="s6-total"></span></li>
              <li><strong>Priority Queue (key, vertex):</strong> <span id="s6-pq"></span></li>
            </ul>
          </div>
        </div>
      </section>

      <section class="s6-section">
        <h3>Time &amp; Space Complexity</h3>
        <table class="s6-table">
          <thead>
            <tr>
              <th>Implementation</th>
              <th>Time Complexity</th>
              <th>Space Complexity</th>
              <th>Best For / Notes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Adjacency Matrix + Linear Scan</td>
              <td><code>O(V²)</code></td>
              <td><code>O(V²)</code></td>
              <td>Very dense graphs; simple to write with no heap.</td>
            </tr>
            <tr class="s6-row-highlight">
              <td>Adjacency List + Binary Min-Heap<br><small>(used in <code>src/prim.js</code>)</small></td>
              <td><code>O((V + E) log V)</code></td>
              <td><code>O(V + E)</code></td>
              <td>Best general-purpose choice. Uses lazy deletion (<code>if (visited[u]) continue</code>) instead of <code>decreaseKey</code>.</td>
            </tr>
            <tr>
              <td>Adjacency List + Fibonacci Heap</td>
              <td><code>O(E + V log V)</code></td>
              <td><code>O(V + E)</code></td>
              <td>Fastest in theory, but complex to implement and rarely faster in practice.</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="s6-section">
        <h3>Key Edge Cases (Handled in <code>src/prim.js</code>)</h3>
        <ul class="s6-edge-list">
          <li><strong>Empty or single-vertex graph:</strong> If <code>n === 0</code>, it immediately returns <code>weight 0, edges 0, connected yes</code>. If <code>n === 1</code> (<code>1 0</code>), <code>firstInComponent</code> prevents counting the starting vertex as an edge, so <code>edges</code> stays <code>0</code>.</li>
          <li><strong>Disconnected graphs:</strong> The outer loop <code>for (let start = 0; start &lt; n; start++)</code> starts a new search from every unvisited vertex, producing a <strong>Minimum Spanning Forest</strong> and returning <code>connected: no</code> when <code>components &gt; 1</code>.</li>
          <li><strong>Zero and negative weights:</strong> <code>minEdge</code> starts at <code>Infinity</code> (not <code>0</code>), and the heap compares raw weights, so negative and zero weights work with no changes.</li>
          <li><strong>Self-loops and parallel edges:</strong> A self-loop points to an already-visited vertex, so <code>!visited[v]</code> ignores it. For parallel edges, <code>w &lt; minEdge[v]</code> pushes the lighter one, which is popped first.</li>
          <li><strong>Outdated heap entries (stale entries):</strong> Because JavaScript has no built-in priority queue with <code>decreaseKey</code>, <code>MinHeap</code> may hold older, heavier copies of a vertex. Once a vertex is popped and marked <code>visited[u] = 1</code>, any later copies are skipped in <code>O(1)</code> time.</li>
        </ul>
      </section>
    `;

        // Reusable paginated Quick Check quiz from app.js
        if (typeof global.renderQuiz === "function") {
            global.renderQuiz(container, QUIZZES, "stage-6");
        }

        const viewJsBtn = container.querySelector("#s6-view-js");
        const viewPseudoBtn = container.querySelector("#s6-view-pseudo");
        const prevBtn = container.querySelector("#s6-prev");
        const nextBtn = container.querySelector("#s6-next");
        const resetBtn = container.querySelector("#s6-reset");
        const counterEl = container.querySelector("#s6-counter");
        const codeEl = container.querySelector("#s6-code");
        const lineNumEl = container.querySelector("#s6-line-num");
        const msgEl = container.querySelector("#s6-msg");
        const visitedEl = container.querySelector("#s6-visited");
        const totalEl = container.querySelector("#s6-total");
        const pqEl = container.querySelector("#s6-pq");

        function updateStepper() {
            const step = steps[currentStep];
            const lines = codeView === "js" ? PRIM_JS_CODE : pseudocode;
            const activeLines = codeView === "js"
                ? (ACTION_TO_JS_LINES[step.action] || [1])
                : [step.pseudocodeLine];
            const activeSet = new Set(activeLines);

            viewJsBtn.classList.toggle("active", codeView === "js");
            viewPseudoBtn.classList.toggle("active", codeView === "pseudo");

            codeEl.innerHTML = lines
                .map(function(line, idx) {
                    const lineNumber = idx + 1;
                    const isActive = activeSet.has(lineNumber);
                    return `
            <div class="s6-code-line ${isActive ? "active" : ""}">
              <span class="s6-ln">${lineNumber}</span>
              <span class="s6-lt">${escapeHtml(line)}</span>
            </div>
          `;
                })
                .join("");

            counterEl.textContent = `Step ${currentStep + 1} of ${steps.length}`;
            prevBtn.disabled = currentStep === 0;
            nextBtn.disabled = currentStep === maxStep;

            lineNumEl.textContent = activeLines.join(", ");
            msgEl.textContent = step.message;
            visitedEl.textContent = step.visited.length ? step.visited.join(", ") : "none";
            totalEl.textContent = step.totalWeight;
            pqEl.textContent = formatPQ(step.priorityQueue);
        }

        viewJsBtn.addEventListener("click", function() {
            codeView = "js";
            updateStepper();
        });

        viewPseudoBtn.addEventListener("click", function() {
            codeView = "pseudo";
            updateStepper();
        });

        prevBtn.addEventListener("click", function() {
            if (currentStep > 0) {
                currentStep -= 1;
                updateStepper();
            }
        });

        nextBtn.addEventListener("click", function() {
            if (currentStep < maxStep) {
                currentStep += 1;
                updateStepper();
            }
        });

        resetBtn.addEventListener("click", function() {
            currentStep = 0;
            updateStepper();
        });

        updateStepper();
    }

    global.Stage6 = { render: render };
})(window);