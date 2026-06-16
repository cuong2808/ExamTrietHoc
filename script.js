let allQuestions = [];
let exams = [];

let currentMode = "practice";
let currentExam = null;

let userAnswers = {};

const EXAM_COUNT = 20;
const QUESTIONS_PER_EXAM = 60;

function shuffle(array) {

    const arr = [...array];

    for (let i = arr.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [arr[i], arr[j]] =
            [arr[j], arr[i]];
    }

    return arr;
}

document.addEventListener(
    "DOMContentLoaded",
    init
);

async function init() {
    const response =
        await fetch("question.json");

    const data =
        await response.json();

    allQuestions =
        data.questions;

    loadOrCreateExams();

    renderExamMenu();

    renderPractice();

    document
        .getElementById(
            "practiceBtn"
        )
        .addEventListener(
            "click",
            renderPractice
        );
}

function generateBalancedExams(
    questionBank
) {

    const exams = [];

    for (
        let i = 1;
        i <= EXAM_COUNT;
        i++
    ) {

        exams.push({
            id: i,
            questions: []
        });
    }

    // Bước 1:
    // đảm bảo toàn bộ 150 câu xuất hiện

    const shuffledQuestions =
        shuffle(questionBank);

    shuffledQuestions.forEach(
        (question, index) => {

            const examIndex =
                index % EXAM_COUNT;

            exams[examIndex]
                .questions
                .push(question.id);
        }
    );

    // Bước 2:
    // bổ sung đủ 60 câu/đề

    exams.forEach(exam => {

        while (
            exam.questions.length <
            QUESTIONS_PER_EXAM
        ) {

            const randomQuestion =
                questionBank[
                    Math.floor(
                        Math.random() *
                        questionBank.length
                    )
                ];

            if (
                !exam.questions.includes(
                    randomQuestion.id
                )
            ) {

                exam.questions.push(
                    randomQuestion.id
                );
            }
        }

        exam.questions =
            shuffle(
                exam.questions
            );
    });

    return exams;
}

function loadOrCreateExams() {
    const saved =
        localStorage.getItem(
            "generatedExams"
        );

    if (saved) {

        exams =
            JSON.parse(saved);

        return;
    }

    exams =
        generateBalancedExams(
            allQuestions
        );

    localStorage.setItem(
        "generatedExams",
        JSON.stringify(exams)
    );
}

function getExamHistory() {

    return JSON.parse(
        localStorage.getItem(
            "examHistory"
        ) || "[]"
    );
}

function saveExamResult(
    result
) {

    const history =
        getExamHistory();

    const index =
        history.findIndex(
            h =>
                h.examId ===
                result.examId
        );

    if (index >= 0) {

        history[index] =
            result;
    }
    else {

        history.push(result);
    }

    localStorage.setItem(
        "examHistory",
        JSON.stringify(history)
    );
}

function renderExamMenu() {

    const history =
        getExamHistory();

    const container =
        document.getElementById(
            "examList"
        );

    container.innerHTML = "";

    exams.forEach(exam => {

        const result =
            history.find(
                h =>
                    h.examId ===
                    exam.id
            );

        const button =
            document.createElement(
                "button"
            );

        button.className =
            "exam-btn";

        if (result) {

            button.innerHTML =
                `Đề ${exam.id} ✓ (${result.score}/10)`;

            button.classList.add(
                "exam-done"
            );
        }
        else {

            button.innerHTML =
                `Đề ${exam.id}`;
        }

        button.onclick =
            () =>
                openExam(
                    exam.id
                );

        container.appendChild(
            button
        );
    });
}

function renderPractice() {
    currentMode =
        "practice";

    currentExam =
        null;

    document.getElementById(
        "headerArea"
    ).innerHTML =
        "<h1>Ôn luyện</h1>";

    document.getElementById(
        "scoreArea"
    ).innerHTML = "";

    renderPracticeQuestions(
        allQuestions
    );
}

function renderPracticeQuestions(questions) {
    const container = document.getElementById("questionContainer");
    container.innerHTML = "";

    questions.forEach((question, index) => {
        const card = document.createElement("div");
        card.className = "question-card";
        card.dataset.questionId = question.id;

        card.innerHTML = `
            <div class="question-title">
                Câu ${index + 1}: ${question.question}
            </div>
            <div class="options"></div>
            <div class="feedback"></div>
        `;

        const optionsDiv = card.querySelector(".options");
        const feedbackDiv = card.querySelector(".feedback");

        Object.entries(question.options).forEach(([key, value]) => {
            const btn = document.createElement("button");
            btn.className = "option";
            btn.dataset.answer = key;
            btn.innerHTML = `<strong>${key}.</strong> ${value}`;

            btn.onclick = () => {
                userAnswers[question.id] = key;

                // disable tất cả nút để không chọn lại
                card.querySelectorAll(".option").forEach(b => {
                    b.disabled = true;
                });

                // kiểm tra đúng sai
                if (key === question.answer) {
                    btn.classList.add("correct");
                    feedbackDiv.innerHTML = `✅ Chính xác! Đáp án đúng là ${question.answer}`;
                } else {
                    btn.classList.add("wrong");
                    const correctBtn = card.querySelector(`[data-answer="${question.answer}"]`);
                    if (correctBtn) correctBtn.classList.add("correct");
                    feedbackDiv.innerHTML = `❌ Đáp án đúng là ${question.answer}`;
                }
            };

            optionsDiv.appendChild(btn);
        });

        container.appendChild(card);
    });
}


function openExam(
    examId
) {
    currentMode ="exam";
    userAnswers = {};
    currentExam =
        exams.find(
            e =>
                e.id ===
                examId
        );

    document.getElementById(
        "headerArea"
    ).innerHTML =
        `<h1>Đề ${examId}</h1>`;

    const questions =
        currentExam.questions.map(
            id =>
                allQuestions.find(
                    q =>
                        q.id === id
                )
        );

    renderExamQuestions(
        questions
    );
}

function renderExamQuestions(questions) {
    const container = document.getElementById("questionContainer");
    container.innerHTML = "";

    questions.forEach((question, index) => {
        const card = document.createElement("div");
        card.className = "question-card";
        card.dataset.questionId = question.id;

        card.innerHTML = `
            <div class="question-title">
                Câu ${index + 1}: ${question.question}
            </div>
            <div class="options"></div>
        `;

        const optionsDiv = card.querySelector(".options");

        Object.entries(question.options).forEach(([key, value]) => {
            const btn = document.createElement("button");
            btn.className = "option";
            btn.dataset.answer = key;
            btn.innerHTML = `<strong>${key}.</strong> ${value}`;

            btn.onclick = () => {
                userAnswers[question.id] = key;

                // highlight lựa chọn
                card.querySelectorAll(".option").forEach(b => b.classList.remove("selected"));
                btn.classList.add("selected");
            };

            optionsDiv.appendChild(btn);
        });

        container.appendChild(card);
    });

    // thêm nút Submit ở cuối danh sách câu hỏi
    const submitBtn = document.createElement("button");
    submitBtn.className = "submit-btn";
    submitBtn.innerText = "Nộp bài";
    submitBtn.onclick = submitExam;

    container.appendChild(submitBtn);
}


function submitExam() {
    let correct = 0;
    const questions =
        currentExam.questions.map(
            id =>
                allQuestions.find(
                    q =>
                        q.id === id
                )
        );

    questions.forEach(
        question => {
            if (
                userAnswers[
                    question.id
                ] ===
                question.answer
            ) {
                correct++;
            }
        }
    );

    const score =
        (
            correct /
            QUESTIONS_PER_EXAM *
            10
        ).toFixed(2);

    saveExamResult({
        examId:
            currentExam.id,
        score,
        correct,
        submittedAt:
            new Date()
                .toISOString()
    });

    document.getElementById(
        "scoreArea"
    ).innerHTML =
        `
        <div class="score-box">
            <h2>Kết quả</h2>
            <p>
                ${correct}/${QUESTIONS_PER_EXAM}
                câu đúng
            </p>
            <p>
                Điểm:
                ${score}/10
            </p>
        </div>
        `;

    showExamAnswers();
    renderExamMenu();
}

function showExamAnswers() {
    document.querySelectorAll(".question-card").forEach(card => {
        const questionId = Number(card.dataset.questionId);
        const question = allQuestions.find(q => q.id === questionId);

        card.querySelectorAll(".option").forEach(btn => {
            const answer = btn.dataset.answer;

            if (answer === question.answer) {
                btn.classList.add("correct");
            }

            if (
                answer === userAnswers[questionId] &&
                answer !== question.answer
            ) {
                btn.classList.add("wrong");

                // thêm dòng feedback nếu chọn sai
                let feedbackDiv = card.querySelector(".feedback");
                if (!feedbackDiv) {
                    feedbackDiv = document.createElement("div");
                    feedbackDiv.className = "feedback";
                    card.appendChild(feedbackDiv);
                }
                feedbackDiv.innerHTML = `❌ Sai rồi. Đáp án đúng là ${question.answer} ✅`;
            }
        });
    });
}
