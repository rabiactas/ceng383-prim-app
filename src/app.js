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

    // Initialize
    buildMenu();
    goToStage(1);
})();