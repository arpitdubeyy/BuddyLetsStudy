
const API_URL = "https://buddyletsstudy-1.onrender.com/process";

const form = document.getElementById("studyForm");
const fileInput = document.getElementById("material");
const fileName = document.getElementById("fileName");
const statusText = document.getElementById("status");
const generateBtn = document.getElementById("generateBtn");

const outputSection = document.getElementById("outputSection");
const outputContent = document.getElementById("outputContent");

let quizAnswers = {};
let currentQuestions = [];

const allowedExtensions = ["pdf", "ppt", "pptx", "docx"];

/* =========================================
   FILE VALIDATION
========================================= */

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];

    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
        alert("Please upload PDF, PPT, PPTX or DOCX.");
        fileInput.value = "";
        fileName.textContent = "Drop your file here";
        return;
    }

    if (file.size > 15 * 1024 * 1024) {
        alert("File size should be below 15 MB.");
        fileInput.value = "";
        fileName.textContent = "Drop your file here";
        return;
    }

    fileName.textContent = file.name;
});

/* =========================================
   FORM SUBMISSION
========================================= */

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const file = fileInput.files[0];

    const selectedMode = document.querySelector(
        'input[name="mode"]:checked'
    );

    if (!file || !selectedMode) {
        statusText.textContent =
            "Please upload a file and select a mode.";
        return;
    }

    const formData = new FormData();

    formData.append("material", file);
    formData.append("mode", selectedMode.value);

    generateBtn.disabled = true;
    generateBtn.textContent = "Processing...";
    statusText.textContent =
        "Your study material is being processed...";

    outputSection.hidden = true;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Processing failed.");
        }

        displayResult(selectedMode.value, data);

        outputSection.hidden = false;

        outputSection.scrollIntoView({
            behavior: "smooth"
        });

        statusText.textContent = "Your content is ready!";

    } catch (error) {
        statusText.textContent =
            "Error: " + error.message +
            " Please check whether the backend is running.";
    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate →";
    }
});

/* =========================================
   DISPLAY RESULT
========================================= */

function displayResult(mode, data) {
    outputContent.replaceChildren();

    const titles = {
        summary: "Your Simple Summary",
        keypoints: "Important Key Points",
        flowchart: "Your Visual Flowchart",
        quiz: "Quiz Practice"
    };

    document.getElementById("outputTitle").textContent =
        titles[mode] || "Generated Content";

    document.getElementById("outputDescription").textContent =
        "Generated from your uploaded study material.";

    if (mode === "summary") {
        renderSummary(data);
    }

    if (mode === "keypoints") {
        renderKeyPoints(data);
    }

    if (mode === "flowchart") {
        renderFlowchart(data);
    }

    if (mode === "quiz") {
        renderQuiz(data);
    }
}

/* =========================================
   SUMMARY
========================================= */

function renderSummary(data) {
    const heading = document.createElement("h3");
    heading.textContent = "In simple words";

    const paragraph = document.createElement("p");
    paragraph.textContent = data.summary || "No summary returned.";

    outputContent.append(heading, paragraph);
}

/* =========================================
   KEY POINTS
========================================= */

function renderKeyPoints(data) {
    const heading = document.createElement("h3");
    heading.textContent = "Remember these points";

    const list = document.createElement("ul");

    (data.key_points || []).forEach(point => {
        const item = document.createElement("li");
        item.textContent = point;
        list.appendChild(item);
    });

    outputContent.append(heading, list);

    if (!data.key_points?.length) {
        outputContent.append("No key points returned.");
    }
}

/* =========================================
   FLOWCHART — QUIZ-STYLE CARD UI
========================================= */

function renderFlowchart(data) {
    const steps = Array.isArray(data.flowchart)
        ? data.flowchart
        : [];

    if (!steps.length) {
        outputContent.textContent = "No flowchart returned.";
        return;
    }

    /* Main flowchart wrapper */
    const wrapper = document.createElement("section");
    wrapper.className = "flowchart-wrap";

    /* Flowchart heading */
    const caption = document.createElement("div");
    caption.className = "flowchart-caption";
    caption.textContent = "Process Overview";

    /* Vertical flow layout */
    const flow = document.createElement("div");
    flow.className = "flowchart";

    steps.forEach((step, index) => {
        /* Individual step card */
        const card = document.createElement("article");
        card.className = "flow-node";

        if (index === 0) {
            card.classList.add("flow-start");
        }

        if (index === steps.length - 1) {
            card.classList.add("flow-end");
        }

        /* Number badge */
        const number = document.createElement("span");
        number.className = "flow-node-number";
        number.textContent = String(index + 1).padStart(2, "0");

        /* Step text */
        const text = document.createElement("div");
        text.className = "flow-node-text";
        text.textContent = typeof step === "string"
            ? step
            : JSON.stringify(step);

        card.append(number, text);
        flow.appendChild(card);

        /* Centered connector between steps */
        if (index < steps.length - 1) {
            const connector = document.createElement("div");
            connector.className = "flow-connector";
            connector.setAttribute("aria-hidden", "true");

            flow.appendChild(connector);
        }
    });

    wrapper.append(caption, flow);
    outputContent.appendChild(wrapper);
}

/* =========================================
   QUIZ
========================================= */

function renderQuiz(data) {
    quizAnswers = {};

    currentQuestions = Array.isArray(data.questions)
        ? data.questions
        : [];

    const questions = currentQuestions;

    if (!questions.length) {
        outputContent.textContent = "No quiz questions returned.";
        return;
    }

    const shell = document.createElement("div");
    shell.className = "quiz-shell";

    /* Quiz introduction */
    const intro = document.createElement("div");
    intro.className = "quiz-intro";

    const progressLabel = document.createElement("span");
    progressLabel.textContent =
        `0 of ${questions.length} answered`;

    const instruction = document.createElement("span");
    instruction.textContent =
        "Choose one answer per question";

    intro.append(progressLabel, instruction);

    /* Progress bar */
    const track = document.createElement("div");
    track.className = "quiz-progress-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(questions.length));
    track.setAttribute("aria-valuenow", "0");

    const fill = document.createElement("div");
    fill.className = "quiz-progress-fill";

    track.appendChild(fill);
    shell.append(intro, track);

    /* Questions */
    questions.forEach((question, qIndex) => {
        const card = document.createElement("article");
        card.className = "quiz-question";

        const head = document.createElement("div");
        head.className = "quiz-question-head";

        const number = document.createElement("span");
        number.className = "quiz-number";
        number.textContent = String(qIndex + 1);

        const title = document.createElement("h4");
        title.textContent =
            question.question || `Question ${qIndex + 1}`;

        head.append(number, title);

        const optionsWrap = document.createElement("div");
        optionsWrap.className = "quiz-options";

        const feedback = document.createElement("p");
        feedback.className = "quiz-feedback";
        feedback.setAttribute("aria-live", "polite");

        const options = Array.isArray(question.options)
            ? question.options
            : [];

        const labels = ["A", "B", "C", "D", "E", "F"];

        options.forEach((option, optionIndex) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "quiz-option";

            const letter = document.createElement("span");
            letter.className = "quiz-option-letter";
            letter.textContent =
                labels[optionIndex] || String(optionIndex + 1);

            const text = document.createElement("span");
            text.className = "quiz-option-text";

            text.textContent = typeof option === "string"
                ? option
                : (option && (option.text || option.label))
                    || JSON.stringify(option);

            button.append(letter, text);

            button.addEventListener("click", () => {
                if (quizAnswers[qIndex] !== undefined) return;

                const correctIndex = Number(question.correct_index);
                const isCorrect = optionIndex === correctIndex;

                quizAnswers[qIndex] = optionIndex;

                const optionButtons =
                    optionsWrap.querySelectorAll(".quiz-option");

                optionButtons.forEach((btn, idx) => {
                    btn.disabled = true;

                    if (idx === correctIndex) {
                        btn.classList.add("correct");
                    }
                });

                if (!isCorrect) {
                    button.classList.add("incorrect");
                }

                feedback.classList.add(
                    "is-visible",
                    isCorrect ? "is-correct" : "is-incorrect"
                );

                feedback.textContent =
                    (isCorrect
                        ? "Correct! "
                        : `Incorrect. Correct answer: ${
                            labels[correctIndex] || correctIndex + 1
                        }. `) +
                    (question.explanation || "");

                updateQuizScore(
                    questions.length,
                    progressLabel,
                    fill,
                    track
                );
            });

            optionsWrap.appendChild(button);
        });

        card.append(head, optionsWrap, feedback);
        shell.appendChild(card);
    });

    /* Score panel */
    const scorePanel = document.createElement("div");
    scorePanel.id = "quizScore";
    scorePanel.className = "quiz-score-panel";

    scorePanel.textContent =
        "Your score will update as you answer.";

    scorePanel.setAttribute("aria-live", "polite");

    shell.appendChild(scorePanel);
    outputContent.appendChild(shell);
}

/* =========================================
   QUIZ SCORE AND PROGRESS
========================================= */

function updateQuizScore(
    total,
    progressLabel,
    progressFill,
    progressTrack
) {
    const answered = Object.keys(quizAnswers).length;

    const correct = Object.entries(quizAnswers).reduce(
        (sum, [idx, answer]) => {
            const question = currentQuestions[Number(idx)];

            return sum +
                (question &&
                Number(question.correct_index) === answer
                    ? 1
                    : 0);
        },
        0
    );

    const percentAnswered = total
        ? (answered / total) * 100
        : 0;

    progressLabel.textContent =
        `${answered} of ${total} answered`;

    progressFill.style.width = `${percentAnswered}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        String(answered)
    );

    const panel = document.getElementById("quizScore");

    if (!panel) return;

    if (answered === total) {
        panel.classList.add("quiz-complete");

        panel.textContent =
            `Quiz complete! Final score: ${correct}/${total} ` +
            `(${Math.round(correct / total * 100)}%).`;
    } else {
        panel.textContent =
            `Progress: ${answered}/${total} answered • ` +
            `Correct: ${correct}/${answered || 0}`;
    }
}
