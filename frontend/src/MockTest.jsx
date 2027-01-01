
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from './api';

function MockTest({ onBack, studentId }) {
  const questions = [
    { section: "Quantitative Aptitude", question: "What is 20% of 250?", options: ["25", "40", "50", "60"], answer: "50" },
    { section: "Quantitative Aptitude", question: "What is 12 × 12?", options: ["124", "144", "134", "154"], answer: "144" },
    { section: "Logical Reasoning", question: "Find the next number: 3, 6, 12, 24, __", options: ["36", "42", "48", "54"], answer: "48" },
    { section: "Logical Reasoning", question: "Find the odd one out.", options: ["Rose", "Lotus", "Lily", "Potato"], answer: "Potato" },
    { section: "Verbal Ability", question: "Choose the synonym of Quick.", options: ["Slow", "Fast", "Weak", "Late"], answer: "Fast" },
    { section: "Verbal Ability", question: "Choose the antonym of Victory.", options: ["Success", "Win", "Defeat", "Achievement"], answer: "Defeat" },
    { section: "Technical", question: "Which language is known as the language of the web?", options: ["HTML", "C", "Java", "Python"], answer: "HTML" },
    { section: "Technical", question: "Which SQL command retrieves records?", options: ["INSERT", "SELECT", "DELETE", "UPDATE"], answer: "SELECT" },
    { section: "Technical", question: "Which keyword defines a function in Python?", options: ["function", "def", "fun", "define"], answer: "def" },
    { section: "Technical", question: "Which data structure follows FIFO?", options: ["Stack", "Queue", "Tree", "Graph"], answer: "Queue" }
  ];

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const resultSaved = useRef(false);

  useEffect(() => {
    if (finished) return;

    const timer = setInterval(() => {
      setTimeLeft(previous => {
        if (previous <= 1) {
          clearInterval(timer);
          setFinished(true);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [finished]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };

  const selectAnswer = (option) => {
    setAnswers(previous => ({
      ...previous,
      [current]: option
    }));
  };

  const score = questions.filter(
    (question, index) => answers[index] === question.answer
  ).length;

  const percentage = Math.round((score / questions.length) * 100);

  const restartTest = () => {
    resultSaved.current = false;
    setCurrent(0);
    setAnswers({});
    setTimeLeft(600);
    setFinished(false);
    setSaveMessage("");
  };

  useEffect(() => {
    if (!finished || resultSaved.current) return;

    resultSaved.current = true;

    const saveResult = async () => {
      setSaving(true);
      setSaveMessage("");

      try {
        await apiFetch("/api/results", {
          method: "POST",
          body: JSON.stringify({
            test_type: "Mock Test",
            score,
            total_questions: questions.length
          })
        });

        setSaveMessage("Result saved successfully!");
      } catch (error) {
        resultSaved.current = false;
        setSaveMessage(error.message || "Could not save result. Please try again.");
      } finally {
        setSaving(false);
      }
    };

    saveResult();
  }, [finished, score]);

  return (
    <div className="mock-test-page">
      <button onClick={onBack}>← Dashboard</button>
      <h1>CampusPrep Mock Test</h1>

      {!finished ? (
        <div>
          <h2>Placement Eligibility Test</h2>
          <h3>Time Remaining: {formatTime(timeLeft)}</h3>

          <p>Question {current + 1} of {questions.length}</p>

          <progress
            value={Object.keys(answers).length}
            max={questions.length}
          />

          <h3>{questions[current].section}</h3>
          <h2>{questions[current].question}</h2>

          {questions[current].options.map((option, index) => (
            <div key={index}>
              <label>
                <input
                  type="radio"
                  name="mock-answer"
                  checked={answers[current] === option}
                  onChange={() => selectAnswer(option)}
                />
                {option}
              </label>
            </div>
          ))}

          <br />

          <button
            onClick={() => setCurrent(previous => Math.max(0, previous - 1))}
            disabled={current === 0}
          >
            Previous
          </button>

          {current < questions.length - 1 ? (
            <button onClick={() => setCurrent(previous => previous + 1)}>
              Next
            </button>
          ) : (
            <button onClick={() => setFinished(true)}>
              Submit Test
            </button>
          )}

          <p>Answered: {Object.keys(answers).length} / {questions.length}</p>
        </div>
      ) : (
        <div>
          <h2>Mock Test Completed!</h2>
          {timeLeft === 0 && <p>Time is up!</p>}
          <h2>Score: {score} / {questions.length}</h2>
          <h3>Percentage: {percentage}%</h3>

          <p>
            {percentage >= 80
              ? "Excellent performance!"
              : percentage >= 50
              ? "Good effort! Keep practising."
              : "Keep learning and try again!"}
          </p>

          {saving && <p>Saving result...</p>}
          {saveMessage && <p>{saveMessage}</p>}

          <button onClick={restartTest}>Retake Test</button>
        </div>
      )}
    </div>
  );
}

export default MockTest;
