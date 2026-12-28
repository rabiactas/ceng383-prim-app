(function(global) {
    const EXAMPLE_GRAPH_TEXT = [
        "4 4",
        "0 1 2",
        "0 2 4",
        "1 2 1",
        "2 3 3"
    ].join("\n");

    const QUIZZES = [
        {
            question: "What is the time complexity of Prim's algorithm using an adjacency list and a binary min-heap (like in src/prim.js)?",
            options: [
                "O(V + E)",
                "O((V + E) log V)",
                "O(V^2 log V)",
                "O(V * E)"
            ],
            correctIndex: 1,
            explanation: "Each vertex is processed once and each edge can trigger at most one heap insertion of O(log V) (or O(log E)), giving O((V + E) log V)."
        },
        {
            question: "In src/prim.js, why does the while loop check 'if (visited[u]) continue;' right after popping from MinHeap?",
            options: [
                "To sort the adjacency list before traversing it",
                "Because the graph might contain negative weights",
                "To skip outdated (stale) heap entries left behind when a cheaper edge to u was pushed later",
                "To stop the algorithm early when the graph is disconnected"
            ],
            correctIndex: 2,
            explanation: "Instead of writing a decreaseKey method, src/prim.js pushes a new (v, w) pair whenever a cheaper edge is found. The cheaper copy is popped first, and older copies are safely skipped once visited[u] is 1."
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
                return `${item.vertex}:${k}`;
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

        container.innerHTML = `
      <h2>Stage 6: Program Implementation</h2>
      <p>Here is how Prim's algorithm translates from pseudocode into a working program like <code>src/prim.js</code>. Use the mini stepper below to follow a small 4-vertex graph: <code>0-1 (2), 0-2 (4), 1-2 (1), 2-3 (3)</code>, starting at vertex <code>0</code>.</p>

      <section class="s6-section">
        <h3>Pseudocode Stepper</h3>
        <div class="step-controls">
          <button id="s6-prev" class="nav-btn">Previous Step</button>
          <span id="s6-counter" class="stage-indicator"></span>
          <button id="s6-next" class="nav-btn">Next Step</button>
          <button id="s6-reset" class="menu-btn">Reset</button>
        </div>

        <div class="s6-stepper-grid">
          <div id="s6-code" class="s6-code-box"></div>
          <div class="s6-state-box">
            <p class="s6-step-label">Active Line: <strong id="s6-line-num">1</strong></p>
            <p id="s6-msg" class="s6-msg"></p>
            <ul class="s6-meta-list">
              <li><strong>Visited:</strong> <span id="s6-visited"></span></li>
              <li><strong>Total Weight:</strong> <span id="s6-total"></span></li>
              <li><strong>Priority Queue:</strong> <span id="s6-pq"></span></li>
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
          <li><strong>Outdated heap entries (lazy deletion):</strong> Because JavaScript has no built-in priority queue with <code>decreaseKey</code>, <code>MinHeap</code> may hold older, heavier copies of a vertex. Once a vertex is popped and marked <code>visited[u] = 1</code>, any later copies are skipped in <code>O(1)</code> time.</li>
        </ul>
      </section>

      <section class="quiz-section">
        <h3>Quick Check</h3>
        ${QUIZZES.map(function(item, qIndex) {
            return `
            <div class="quiz-card" data-q="${qIndex}">
              <p class="quiz-question">${qIndex + 1}. ${escapeHtml(item.question)}</p>
              ${item.options
                    .map(function(opt, optIndex) {
                        return `<label class="quiz-option"><input type="radio" name="s6-q-${qIndex}" value="${optIndex}" /> ${escapeHtml(opt)}</label>`;
                    })
                    .join("")}
              <button class="check-btn" data-check="${qIndex}">Check Answer</button>
              <p class="feedback" id="s6-fb-${qIndex}"></p>
            </div>
          `;
        }).join("")}
      </section>
    `;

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
            const activeLine = step.pseudocodeLine; // 1-based

            codeEl.innerHTML = pseudocode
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

            counterEl.textContent = `Step ${currentStep + 1} of ${steps.length}`;
            prevBtn.disabled = currentStep === 0;
            nextBtn.disabled = currentStep === maxStep;

            lineNumEl.textContent = activeLine;
            msgEl.textContent = step.message;
            visitedEl.textContent = step.visited.length ? step.visited.join(", ") : "none";
            totalEl.textContent = step.totalWeight;
            pqEl.textContent = formatPQ(step.priorityQueue);
        }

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

        // Wire up Quick Check quizzes
        QUIZZES.forEach(function(item, qIndex) {
            const btn = container.querySelector(`[data-check="${qIndex}"]`);
            const feedback = container.querySelector(`#s6-fb-${qIndex}`);

            btn.addEventListener("click", function() {
                const selected = container.querySelector(`input[name="s6-q-${qIndex}"]:checked`);
                if (!selected) {
                    feedback.textContent = "Please select an option first.";
                    feedback.className = "feedback wrong";
                    return;
                }
                if (Number(selected.value) === item.correctIndex) {
                    feedback.textContent = "Correct! " + item.explanation;
                    feedback.className = "feedback correct";
                } else {
                    feedback.textContent = "Not quite. " + item.explanation;
                    feedback.className = "feedback wrong";
                }
            });
        });

        updateStepper();
    }

    global.Stage6 = { render: render };
})(window);