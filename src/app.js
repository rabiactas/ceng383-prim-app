(function() {
    const stages = window.APP_CONTENT.stages;
    const lessons = window.APP_CONTENT.lessons;

    const menuEl = document.getElementById("stage-menu");
    const contentEl = document.getElementById("content-area");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const indicatorEl = document.getElementById("stage-indicator");

    let currentStageId = 1;

    function buildMenu() {
        menuEl.innerHTML = "";
        stages.forEach(function(stage) {
            const btn = document.createElement("button");
            btn.className = "menu-btn";
            btn.textContent = stage.title;
            btn.dataset.stageId = stage.id;
            btn.addEventListener("click", function() {
                goToStage(stage.id);
            });
            menuEl.appendChild(btn);
        });
    }

    function updateMenuAndFooter() {
        const buttons = menuEl.querySelectorAll(".menu-btn");
        buttons.forEach(function(btn) {
            const id = Number(btn.dataset.stageId);
            btn.classList.toggle("active", id === currentStageId);
        });

        prevBtn.disabled = currentStageId === 1;
        nextBtn.disabled = currentStageId === stages.length;
        indicatorEl.textContent = `Stage ${currentStageId} of ${stages.length}`;
    }
    function renderQuiz(container, quizItems, quizId) {
        if (!Array.isArray(quizItems) || quizItems.length === 0) return;

        let currentIndex = 0;
        const letters = ["A", "B", "C", "D", "E", "F"];
        const state = quizItems.map(function() {
            return { selectedIndex: null, checked: false };
        });

        const quizSection = document.createElement("section");
        quizSection.className = "quiz-section";

        const header = document.createElement("div");
        header.className = "quiz-header";

        const quizTitle = document.createElement("h3");
        quizTitle.textContent = "Quick Check";

        const progressEl = document.createElement("span");
        progressEl.className = "quiz-progress";

        header.appendChild(quizTitle);
        header.appendChild(progressEl);
        quizSection.appendChild(header);

        const cardContainer = document.createElement("div");
        quizSection.appendChild(cardContainer);

        const nav = document.createElement("div");
        nav.className = "quiz-nav";

        const prevQBtn = document.createElement("button");
        prevQBtn.type = "button";
        prevQBtn.className = "quiz-nav-btn";
        prevQBtn.textContent = "Previous Question";

        const nextQBtn = document.createElement("button");
        nextQBtn.type = "button";
        nextQBtn.className = "quiz-nav-btn";
        nextQBtn.textContent = "Next Question";

        nav.appendChild(prevQBtn);
        nav.appendChild(nextQBtn);
        quizSection.appendChild(nav);

        function getFeedbackText(item, chosenIndex) {
            if (Array.isArray(item.optionFeedback) && item.optionFeedback[chosenIndex]) {
                return item.optionFeedback[chosenIndex];
            }
            return item.explanation || "";
        }

        function showFeedback(feedbackEl, item, chosenIndex) {
            const detail = getFeedbackText(item, chosenIndex);
            if (chosenIndex === item.correctIndex) {
                feedbackEl.textContent = "Correct! " + detail;
                feedbackEl.className = "feedback correct";
            } else {
                feedbackEl.textContent = "Not quite. " + detail;
                feedbackEl.className = "feedback wrong";
            }
        }

        function renderCurrentQuestion() {
            const item = quizItems[currentIndex];
            const qState = state[currentIndex];

            progressEl.textContent = `Question ${currentIndex + 1} of ${quizItems.length}`;
            prevQBtn.disabled = currentIndex === 0;
            nextQBtn.disabled = currentIndex === quizItems.length - 1;

            cardContainer.innerHTML = "";

            const card = document.createElement("div");
            card.className = "quiz-card";

            const qText = document.createElement("p");
            qText.className = "quiz-question";
            qText.textContent = `${currentIndex + 1}. ${item.question}`;
            card.appendChild(qText);

            const groupName = `${quizId}-q-${currentIndex}`;

            const feedback = document.createElement("p");
            feedback.className = "feedback";
            feedback.setAttribute("aria-live", "polite");

            item.options.forEach(function(optText, optIndex) {
                const label = document.createElement("label");
                label.className = "quiz-option";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = groupName;
                radio.value = optIndex;
                radio.checked = qState.selectedIndex === optIndex;

                radio.addEventListener("change", function() {
                    qState.selectedIndex = optIndex;
                    qState.checked = false;
                    feedback.textContent = "";
                    feedback.className = "feedback";
                });

                const prefix = letters[optIndex] ? `${letters[optIndex]}. ` : "";
                label.appendChild(radio);
                label.appendChild(document.createTextNode(" " + prefix + optText));
                card.appendChild(label);
            });

            const checkBtn = document.createElement("button");
            checkBtn.type = "button";
            checkBtn.className = "check-btn";
            checkBtn.textContent = "Check Answer";

            checkBtn.addEventListener("click", function() {
                if (qState.selectedIndex === null) {
                    feedback.textContent = "Please select an option first.";
                    feedback.className = "feedback wrong";
                    return;
                }
                qState.checked = true;
                showFeedback(feedback, item, qState.selectedIndex);
            });

            if (qState.checked && qState.selectedIndex !== null) {
                showFeedback(feedback, item, qState.selectedIndex);
            }

            card.appendChild(checkBtn);
            card.appendChild(feedback);
            cardContainer.appendChild(card);
        }

        prevQBtn.addEventListener("click", function() {
            if (currentIndex > 0) {
                currentIndex--;
                renderCurrentQuestion();
            }
        });

        nextQBtn.addEventListener("click", function() {
            if (currentIndex < quizItems.length - 1) {
                currentIndex++;
                renderCurrentQuestion();
            }
        });

        renderCurrentQuestion();
        container.appendChild(quizSection);
    }

    // Make renderQuiz reusable from Stage 4–6 scripts as well
    window.renderQuiz = renderQuiz;

    function computeMstWeight(nodes, edges) {
        if (!nodes.length) return 0;
        const inTree = new Set([nodes[0].id]);
        let total = 0;

        while (inTree.size < nodes.length) {
            let bestEdge = null;
            edges.forEach(function(edge) {
                const uIn = inTree.has(edge.u);
                const vIn = inTree.has(edge.v);
                if (uIn !== vIn) {
                    if (!bestEdge || edge.weight < bestEdge.weight) {
                        bestEdge = edge;
                    }
                }
            });
            if (!bestEdge) break;
            total += bestEdge.weight;
            inTree.add(bestEdge.u);
            inTree.add(bestEdge.v);
        }
        return total;
    }

    function renderInteractiveMst(container, config) {
        const SVG_NS = "http://www.w3.org/2000/svg";
        const selectedIds = new Set();
        const optimalWeight = computeMstWeight(config.nodes, config.edges);
        const nodeMap = {};
        config.nodes.forEach(function(n) {
            nodeMap[n.id] = n;
        });

        const wrapper = document.createElement("div");
        wrapper.className = "mst-try-box";

        const title = document.createElement("p");
        title.className = "mst-try-instruction";
        title.textContent = config.instruction;
        wrapper.appendChild(title);

        const stats = document.createElement("div");
        stats.className = "mst-try-stats";
        wrapper.appendChild(stats);

        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("class", "mst-try-svg");
        svg.setAttribute("viewBox", "0 0 420 270");
        svg.setAttribute("role", "group");
        svg.setAttribute("aria-label", "Interactive 5-building campus graph. Click or press Enter on cables to select them.");

        const edgeElements = {};

        config.edges.forEach(function(edge) {
            const n1 = nodeMap[edge.u];
            const n2 = nodeMap[edge.v];
            const mx = (n1.x + n2.x) / 2;
            const my = (n1.y + n2.y) / 2;

            const g = document.createElementNS(SVG_NS, "g");
            g.setAttribute("class", "mst-edge");
            g.setAttribute("tabindex", "0");
            g.setAttribute("role", "button");
            g.setAttribute("aria-pressed", "false");
            g.setAttribute("aria-label", `${n1.label} to ${n2.label}, cost ${edge.weight}`);

            // Wide invisible hit area for easier clicking
            const hitLine = document.createElementNS(SVG_NS, "line");
            hitLine.setAttribute("x1", n1.x);
            hitLine.setAttribute("y1", n1.y);
            hitLine.setAttribute("x2", n2.x);
            hitLine.setAttribute("y2", n2.y);
            hitLine.setAttribute("class", "mst-edge-hit");

            const line = document.createElementNS(SVG_NS, "line");
            line.setAttribute("x1", n1.x);
            line.setAttribute("y1", n1.y);
            line.setAttribute("x2", n2.x);
            line.setAttribute("y2", n2.y);
            line.setAttribute("class", "mst-edge-line");

            const badge = document.createElementNS(SVG_NS, "circle");
            badge.setAttribute("cx", mx);
            badge.setAttribute("cy", my);
            badge.setAttribute("r", "12");
            badge.setAttribute("class", "mst-weight-bg");

            const label = document.createElementNS(SVG_NS, "text");
            label.setAttribute("x", mx);
            label.setAttribute("y", my + 4);
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("class", "diag-weight-text");
            label.textContent = String(edge.weight);

            g.appendChild(hitLine);
            g.appendChild(line);
            g.appendChild(badge);
            g.appendChild(label);

            function toggleEdge() {
                if (selectedIds.has(edge.id)) {
                    selectedIds.delete(edge.id);
                } else {
                    selectedIds.add(edge.id);
                }
                updateView();
            }

            g.addEventListener("click", toggleEdge);
            g.addEventListener("keydown", function(ev) {
                if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    toggleEdge();
                }
            });

            edgeElements[edge.id] = g;
            svg.appendChild(g);
        });

        config.nodes.forEach(function(node) {
            const circle = document.createElementNS(SVG_NS, "circle");
            circle.setAttribute("cx", node.x);
            circle.setAttribute("cy", node.y);
            circle.setAttribute("r", "11");
            circle.setAttribute("class", "diag-vertex");

            const text = document.createElementNS(SVG_NS, "text");
            text.setAttribute("x", node.labelX);
            text.setAttribute("y", node.labelY);
            text.setAttribute("text-anchor", node.anchor);
            text.setAttribute("class", "diag-vertex-label");
            text.textContent = node.label;

            svg.appendChild(circle);
            svg.appendChild(text);
        });

        wrapper.appendChild(svg);

        const controls = document.createElement("div");
        controls.className = "mst-try-controls";

        const checkBtn = document.createElement("button");
        checkBtn.type = "button";
        checkBtn.className = "check-btn";
        checkBtn.textContent = "Check My Tree";

        const resetBtn = document.createElement("button");
        resetBtn.type = "button";
        resetBtn.className = "quiz-nav-btn";
        resetBtn.textContent = "Reset";

        controls.appendChild(checkBtn);
        controls.appendChild(resetBtn);
        wrapper.appendChild(controls);

        const feedback = document.createElement("p");
        feedback.className = "feedback mst-try-feedback";
        feedback.setAttribute("aria-live", "polite");
        wrapper.appendChild(feedback);

        function updateView() {
            let totalCost = 0;
            config.edges.forEach(function(edge) {
                const isSelected = selectedIds.has(edge.id);
                const g = edgeElements[edge.id];
                g.classList.toggle("selected", isSelected);
                g.setAttribute("aria-pressed", isSelected ? "true" : "false");
                if (isSelected) totalCost += edge.weight;
            });

            stats.textContent = `Selected cables: ${selectedIds.size} (need ${config.nodes.length - 1}) · Total cost: ${totalCost}`;
            feedback.textContent = "";
            feedback.className = "feedback mst-try-feedback";
        }

        checkBtn.addEventListener("click", function() {
            const chosen = config.edges.filter(function(e) {
                return selectedIds.has(e.id);
            });

            if (chosen.length === 0) {
                feedback.textContent = "Select some cables on the map first, then click Check My Tree.";
                feedback.className = "feedback wrong mst-try-feedback";
                return;
            }

            // Union-Find to check cycles and connectivity
            const parent = {};
            const degree = {};
            config.nodes.forEach(function(n) {
                parent[n.id] = n.id;
                degree[n.id] = 0;
            });

            function find(x) {
                while (parent[x] !== x) {
                    parent[x] = parent[parent[x]];
                    x = parent[x];
                }
                return x;
            }

            let hasCycle = false;
            let totalCost = 0;

            chosen.forEach(function(e) {
                totalCost += e.weight;
                degree[e.u]++;
                degree[e.v]++;
                const ru = find(e.u);
                const rv = find(e.v);
                if (ru === rv) {
                    hasCycle = true;
                } else {
                    parent[ru] = rv;
                }
            });

            const root0 = find(config.nodes[0].id);
            const allConnected = config.nodes.every(function(n) {
                return find(n.id) === root0;
            });
            const isolatedNames = config.nodes
                .filter(function(n) { return degree[n.id] === 0; })
                .map(function(n) { return n.label; });

            if (hasCycle && !allConnected) {
                feedback.textContent = "Your selection has a cycle (a closed loop) and still leaves the campus disconnected. Remove an edge from the loop and connect the remaining buildings.";
                feedback.className = "feedback wrong mst-try-feedback";
            } else if (hasCycle) {
                feedback.textContent = "You made a cycle! A spanning tree cannot have closed loops—unselect one cable in the loop.";
                feedback.className = "feedback wrong mst-try-feedback";
            } else if (!allConnected) {
                if (isolatedNames.length > 0) {
                    feedback.textContent = `You missed at least one building (${isolatedNames.join(", ")}). Every building must be connected to the network.`;
                } else {
                    feedback.textContent = "Every building has a cable, but the campus is split into separate disconnected groups. Add a cable to join them into one network.";
                }
                feedback.className = "feedback wrong mst-try-feedback";
            } else if (totalCost === optimalWeight) {
                feedback.textContent = `You found the Minimum Spanning Tree! All ${config.nodes.length} buildings are connected with no cycles for the lowest possible cost of ${optimalWeight}.`;
                feedback.className = "feedback correct mst-try-feedback";
            } else {
                feedback.textContent = `Valid spanning tree (no cycles, all buildings connected) with total cost ${totalCost}, but a cheaper spanning tree exists. Try swapping an expensive cable for a cheaper one!`;
                feedback.className = "feedback wrong mst-try-feedback";
            }
        });

        resetBtn.addEventListener("click", function() {
            selectedIds.clear();
            updateView();
        });

        updateView();
        container.appendChild(wrapper);
    }
    function renderLesson(stageId) {
        const lesson = lessons[stageId];
        contentEl.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = lesson.heading;
        contentEl.appendChild(heading);

        lesson.paragraphs.forEach(function(text, index) {
            const p = document.createElement("p");
            p.textContent = text;
            contentEl.appendChild(p);

            if (lesson.diagram && lesson.diagram.afterParagraph === index) {
                const figure = document.createElement("figure");
                figure.className = "lesson-diagram";
                figure.innerHTML = lesson.diagram.svg;

                if (lesson.diagram.caption) {
                    const caption = document.createElement("figcaption");
                    caption.textContent = lesson.diagram.caption;
                    figure.appendChild(caption);
                }

                contentEl.appendChild(figure);
            }
            if (lesson.interactiveMst && lesson.interactiveMst.afterParagraph === index) {
                renderInteractiveMst(contentEl, lesson.interactiveMst);
            }
        });

        renderQuiz(contentEl, lesson.quiz, `stage-${stageId}`);
    }

    function renderPlaceholder(stage) {
        contentEl.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = stage.title;
        contentEl.appendChild(heading);

        const box = document.createElement("div");
        box.className = "placeholder-box";
        box.textContent = "This stage will be implemented in a later step.";
        contentEl.appendChild(box);
    }

    function goToStage(stageId) {
        if (stageId < 1 || stageId > stages.length) return;
        currentStageId = stageId;

        const stage = stages.find(function(s) {
            return s.id === stageId;
        });

        if (lessons[stageId]) {
            renderLesson(stageId);
        } else if (stageId === 4 && window.Stage4) {
            window.Stage4.render(contentEl);
        } else if (stageId === 5 && window.Stage5) {
            window.Stage5.render(contentEl);
        } else if (stageId === 6 && window.Stage6) {
            window.Stage6.render(contentEl);
        } else {
            renderPlaceholder(stage);
        }

        updateMenuAndFooter();
    }

    prevBtn.addEventListener("click", function() {
        goToStage(currentStageId - 1);
    });

    nextBtn.addEventListener("click", function() {
        goToStage(currentStageId + 1);
    });

    const cbToggleBtn = document.getElementById("cb-toggle");

    function setColorblindMode(enabled) {
        document.body.classList.toggle("colorblind-mode", enabled);
        if (cbToggleBtn) {
            cbToggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
            cbToggleBtn.textContent = enabled ? "Colorblind Mode: On" : "Colorblind Mode: Off";
        }
        try {
            localStorage.setItem("prim-colorblind-mode", enabled ? "1" : "0");
        } catch (e) {
            // Ignore storage errors in restricted browser modes
        }
    }

    if (cbToggleBtn) {
        let savedCb = false;
        try {
            savedCb = localStorage.getItem("prim-colorblind-mode") === "1";
        } catch (e) {
            savedCb = false;
        }
        setColorblindMode(savedCb);

        cbToggleBtn.addEventListener("click", function() {
            const isCurrentlyOn = document.body.classList.contains("colorblind-mode");
            setColorblindMode(!isCurrentlyOn);
        });
    }
    // Initialize
    buildMenu();
    goToStage(1);
})();