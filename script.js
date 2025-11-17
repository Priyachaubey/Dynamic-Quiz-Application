const QUIZ_DURATION = 20;
const API_KEY = "";

// Question Data
const allQuestions = [
    { id: 1, category: "Science", difficulty: "easy", question: "What is H2O commonly known as? (Q1)", options: ["Salt", "Sugar", "Water", "Air"], correctIndex: 2 },
    { id: 2, category: "Science", difficulty: "easy", question: "Which planet is known as the 'Red Planet'? (Q2)", options: ["Venus", "Mars", "Jupiter", "Saturn"], correctIndex: 1 },
    { id: 3, category: "History", difficulty: "medium", question: "In which year did the Titanic sink? (Q3)", options: ["1910", "1912", "1914", "1916"], correctIndex: 1 },
    { id: 4, category: "History", difficulty: "hard", question: "Who was the first Roman Emperor? (Q4)", options: ["Julius Caesar", "Constantine", "Augustus", "Nero"], correctIndex: 2 },
    { id: 5, category: "Tech", difficulty: "easy", question: "What does 'HTTP' stand for? (Q5)", options: ["Hyper Text Transfer Protocol", "High Tech Training Program", "Hyperlink Test Tool Page", "Home Test Transfer Process"], correctIndex: 0 },
];

let quizQuestions = [];
let currentQuestionIndex = 0;
let timerInterval;
let timeRemaining = QUIZ_DURATION;
let userAnswers = [];
let startTime;
let userName = "";

// DOM Elements
const configScreen = document.getElementById('config-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');
const timerDisplay = document.getElementById('timer-display');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextSubmitBtn = document.getElementById('next-submit-btn');
const prevBtn = document.getElementById('prev-btn');

function startQuiz() {
    userName = document.getElementById('username').value || "Guest";
    const category = document.getElementById('category').value;
    const difficulty = document.getElementById('difficulty').value;

    quizQuestions = allQuestions.filter(q =>
        (category === "All" || q.category === category) &&
        (difficulty === "All" || q.difficulty === difficulty)
    );

    if (quizQuestions.length === 0) return;

    userAnswers = quizQuestions.map(q => ({
        questionId: q.id,
        selectedIndex: null,
        timeSpent: 0
    }));

    configScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");

    currentQuestionIndex = 0;
    document.getElementById('total-q-count').textContent = quizQuestions.length;

    displayQuestion(currentQuestionIndex);
}

function displayQuestion(index) {
    clearInterval(timerInterval);

    if (index < 0 || index >= quizQuestions.length) return;

    currentQuestionIndex = index;
    const q = quizQuestions[index];
    const currentAnswer = userAnswers[index];

    document.getElementById('current-q-index').textContent = index + 1;
    questionText.textContent = `${index + 1}. ${q.question}`;

    prevBtn.disabled = index === 0;

    if (index === quizQuestions.length - 1) {
        nextSubmitBtn.textContent = "Submit Quiz";
        nextSubmitBtn.classList.remove("bg-green-500");
        nextSubmitBtn.classList.add("bg-blue-600");
    } else {
        nextSubmitBtn.textContent = "Next";
        nextSubmitBtn.classList.add("bg-green-500");
        nextSubmitBtn.classList.remove("bg-blue-600");
    }

    optionsContainer.innerHTML = "";
    q.options.forEach((option, i) => {
        const button = document.createElement("button");
        button.className = `option-button w-full text-left p-4 border rounded-lg font-medium ${
            currentAnswer.selectedIndex === i ? "selected-option" : "bg-gray-100"
        }`;

        button.textContent = `${i + 1}. ${option}`;
        button.onclick = () => selectAnswer(index, i);

        optionsContainer.appendChild(button);
    });

    startTimer(currentAnswer.timeSpent);
}

function selectAnswer(qIndex, oIndex) {
    const elapsed = QUIZ_DURATION - timeRemaining;
    userAnswers[qIndex].selectedIndex = oIndex;

    if (userAnswers[qIndex].timeSpent === 0) {
        userAnswers[qIndex].timeSpent += elapsed;
    } else {
        userAnswers[qIndex].timeSpent += elapsed;
    }

    timeRemaining = QUIZ_DURATION;
    clearInterval(timerInterval);

    const buttons = optionsContainer.querySelectorAll(".option-button");
    buttons.forEach((btn, i) => {
        btn.classList.remove("selected-option");
        if (i === oIndex) btn.classList.add("selected-option");
    });
}

function startTimer(initialTimeSpent) {
    timeRemaining = QUIZ_DURATION - initialTimeSpent;
    if (timeRemaining <= 0) timeRemaining = 1;

    startTime = Date.now();
    timerDisplay.textContent = timeRemaining;

    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        timeRemaining = QUIZ_DURATION - (initialTimeSpent + elapsed);

        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            userAnswers[currentQuestionIndex].timeSpent = QUIZ_DURATION;
            nextQuestion();
        } else {
            timerDisplay.textContent = timeRemaining;
        }
    }, 1000);
}

function navigateQuestion(direction) {
    if (direction === -1 && currentQuestionIndex > 0)
        displayQuestion(currentQuestionIndex - 1);
}

function nextQuestion() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    userAnswers[currentQuestionIndex].timeSpent += elapsed;

    if (currentQuestionIndex < quizQuestions.length - 1)
        displayQuestion(currentQuestionIndex + 1);
    else
        submitQuiz();
}

function submitQuiz() {
    clearInterval(timerInterval);

    let correctCount = 0, incorrectCount = 0, totalTime = 0;

    userAnswers.forEach((ua, i) => {
        totalTime += ua.timeSpent;
        if (ua.selectedIndex === quizQuestions[i].correctIndex) correctCount++;
        else incorrectCount++;
    });

    const percentage = Math.round((correctCount / quizQuestions.length) * 100);

    quizScreen.classList.add("hidden");
    resultsScreen.classList.remove("hidden");

    document.getElementById("user-greeting").textContent = `Hello, ${userName}!`;
    document.getElementById("correct-answers").textContent = correctCount;
    document.getElementById("incorrect-answers").textContent = incorrectCount;
    document.getElementById("total-score").textContent = percentage;
    document.getElementById("total-time-spent").textContent = totalTime;

    renderCharts(correctCount, incorrectCount, quizQuestions.length);
}

function renderCharts(correct, incorrect, total) {
    new Chart(document.getElementById("correctnessChart"), {
        type: "doughnut",
        data: {
            labels: ["Correct", "Incorrect"],
            datasets: [{
                data: [correct, incorrect],
                backgroundColor: ["#10b981", "#ef4444"]
            }]
        }
    });

    new Chart(document.getElementById("timeSpentChart"), {
        type: "bar",
        data: {
            labels: quizQuestions.map((q, i) => `Q${i + 1}`),
            datasets: [{
                data: userAnswers.map(a => a.timeSpent),
                backgroundColor: "#6366f1"
            }]
        }
    });
}
