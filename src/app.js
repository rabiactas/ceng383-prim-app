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

        // Quiz section
        const quizSection = document.createElement("section");
        quizSection.className = "quiz-section";

        const quizTitle = document.createElement("h3");
        quizTitle.textContent = "Quick Check";
        quizSection.appendChild(quizTitle);

        lesson.quiz.forEach(function(item, qIndex) {
            const card = document.createElement("div");
            card.className = "quiz-card";

            const qText = document.createElement("p");
            qText.className = "quiz-question";
            qText.textContent = `${qIndex + 1}. ${item.question}`;
            card.appendChild(qText);

            const groupName = `stage-${stageId}-q-${qIndex}`;

            item.options.forEach(function(optText, optIndex) {
                const label = document.createElement("label");
                label.className = "quiz-option";

                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = groupName;
                radio.value = optIndex;

                label.appendChild(radio);
                label.appendChild(document.createTextNode(" " + optText));
                card.appendChild(label);
            });

            const checkBtn = document.createElement("button");
            checkBtn.className = "check-btn";
            checkBtn.textContent = "Check Answer";

            const feedback = document.createElement("p");
            feedback.className = "feedback";

            checkBtn.addEventListener("click", function() {
                const selected = card.querySelector(`input[name="${groupName}"]:checked`);
                if (!selected) {
                    feedback.textContent = "Please select an option first.";
                    feedback.className = "feedback wrong";
                    return;
                }

                const chosenIndex = Number(selected.value);
                if (chosenIndex === item.correctIndex) {
                    feedback.textContent = "Correct! " + item.explanation;
                    feedback.className = "feedback correct";
                } else {
                    feedback.textContent = "Not quite. " + item.explanation;
                    feedback.className = "feedback wrong";
                }
            });

            card.appendChild(checkBtn);
            card.appendChild(feedback);
            quizSection.appendChild(card);
        });

        contentEl.appendChild(quizSection);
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