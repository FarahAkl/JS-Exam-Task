const counter = document.getElementById("counter");
const timer = document.getElementById("timer");

const options = document.getElementById("options");
const question = document.getElementById("question");

const resultContainer = document.getElementById("result-container");
const scoreElement = document.getElementById("score");
const percentageElement = document.getElementById("percentage");
const questionContainer = document.getElementById("question-container");

const nextButton = document.getElementById("nextBtn");
const previousButton = document.getElementById("prevBtn");
const submitButton = document.getElementById("submitBtn");

let currentQuestionIndex = 0;
let examSubmitted = false;
let timerInterval;

const getQuestions = async () => {
  const response = await fetch("questions.json");
  if (!response.ok) {
    throw new Error("Failed to load questions");
  }

  const data = await response.json();

  return data.questions;
};

const data = await getQuestions();
let userAnswers = Array(data.length).fill(null);

const displayQuestion = () => {
  if (examSubmitted) return;

  const currentQuestion = data[currentQuestionIndex];
  question.textContent = currentQuestion.question;
  counter.textContent = `Question ${currentQuestionIndex + 1} / ${data.length}`;
  options.innerHTML = "";

  currentQuestion.options.forEach((option, index) => {
    const li = document.createElement("li");

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "option";
    input.value = index;
    input.id = `option${index}`;

    input.checked = userAnswers[currentQuestionIndex] === index;

    const label = document.createElement("label");
    label.htmlFor = `option${index}`;
    label.textContent = option;

    if (input.checked) {
      li.classList.add("selected");
    }

    input.addEventListener("change", () => {
      userAnswers[currentQuestionIndex] = index;

      options.querySelectorAll("li").forEach((item) => {
        item.classList.remove("selected");
      });

      li.classList.add("selected");
    });

    li.addEventListener("click", (event) => {
      if (event.target !== input) {
        input.checked = true;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    });

    li.appendChild(input);
    li.appendChild(label);

    options.appendChild(li);
  });

  previousButton.disabled = currentQuestionIndex === 0;
  nextButton.disabled = currentQuestionIndex === data.length - 1;
};

nextButton.addEventListener("click", () => {
  if (currentQuestionIndex < data.length - 1 && !examSubmitted) {
    currentQuestionIndex++;
    displayQuestion();
  }
});

previousButton.addEventListener("click", () => {
  if (currentQuestionIndex > 0 && !examSubmitted) {
    currentQuestionIndex--;
    displayQuestion();
  }
});

const submitExam = () => {
  if (examSubmitted) return;

  examSubmitted = true;

  clearInterval(timerInterval);

  let score = 0;
  let totalPoints = 0;

  data.forEach((q, index) => {
    totalPoints += q.points;

    if (userAnswers[index] === q.correctOption) {
      score += q.points;
    }
  });

  const percentage = totalPoints > 0 ? (score / totalPoints) * 100 : 0;

  questionContainer.hidden = true;
  previousButton.hidden = true;
  nextButton.hidden = true;
  submitButton.hidden = true;
  counter.hidden = true;
  timer.hidden = true;

  resultContainer.hidden = false;

  scoreElement.textContent = `Your Score: ${score} / ${totalPoints}`;
  percentageElement.textContent = `Percentage: ${percentage.toFixed(2)}%`;
};

submitButton.addEventListener("click", submitExam);

const startTimer = () => {
  let timeLeft = 10 * 60;

  const updateTimer = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timer.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (timeLeft === 0) {
      clearInterval(timerInterval);
      submitExam();
      return;
    }

    timeLeft--;
  };

  updateTimer();

  timerInterval = setInterval(updateTimer, 1000);
};

displayQuestion();
startTimer();
