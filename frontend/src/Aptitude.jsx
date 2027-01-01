
import { useState, useEffect } from 'react';

function Aptitude({ onBack, studentId }) {
  const questionData = {
    "Quantitative Aptitude": [
      { question: "What is 25% of 200?", options: ["25", "40", "50", "75"], answer: "50" },
      { question: "What is the square of 15?", options: ["125", "225", "215", "250"], answer: "225" },
      { question: "If 5 pens cost ₹50, what is the cost of 1 pen?", options: ["₹5", "₹10", "₹15", "₹20"], answer: "₹10" }
    ],
    "Logical Reasoning": [
      { question: "Find the next number: 2, 4, 8, 16, __", options: ["20", "24", "32", "36"], answer: "32" },
      { question: "Find the odd one out.", options: ["Apple", "Mango", "Carrot", "Banana"], answer: "Carrot" },
      { question: "If CAT is coded as DBU, how is DOG coded?", options: ["EPH", "EOG", "FPH", "DPH"], answer: "EPH" }
    ],
    "Verbal Ability": [
      { question: "Choose the synonym of Happy.", options: ["Sad", "Joyful", "Angry", "Tired"], answer: "Joyful" },
      { question: "Choose the antonym of Ancient.", options: ["Old", "Historic", "Modern", "Past"], answer: "Modern" },
      { question: "Choose the correct spelling.", options: ["Recieve", "Receive", "Receeve", "Receve"], answer: "Receive" }
    ],
    "Data Interpretation": [
      { question: "A shop sold 20 pens on Monday and 30 on Tuesday. What is the total?", options: ["40", "50", "60", "70"], answer: "50" },
      { question: "A student scored 40 out of 50. What is the percentage?", options: ["60%", "70%", "80%", "90%"], answer: "80%" },
      { question: "Sales increased from 100 to 150. What is the increase?", options: ["25", "40", "50", "60"], answer: "50" }
    ]
  };

  const [category, setCategory] = useState("");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const questions = category ? questionData[category] : [];

  useEffect(() => {
    if (!category || finished) return;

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
  }, [category, finished]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const startCategory = (name) => {
    setCategory(name);
    setCurrent(0);
    setSelected("");
    setScore(0);
    setSubmitted(false);
    setFinished(false);
    setTimeLeft(300);
    setSaveMessage("");
  };

  const handleSubmit = () => {
    if (!selected || submitted) return;

    if (selected === questions[current].answer) {
      setScore(previous => previous + 1);
    }

    setSubmitted(true);
  };

  const handleNext = () => {
    if (current === questions.length - 1) {
      setFinished(true);
    } else {
      setCurrent(previous => previous + 1);
      setSelected("");
      setSubmitted(false);
    }
  };

  const backToCategories = () => {
    setCategory("");
    setCurrent(0);
    setSelected("");
    setScore(0);
    setSubmitted(false);
    setFinished(false);
    setTimeLeft(300);
    setSaveMessage("");
  };

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  useEffect(() => {
    if (!finished || !category || !studentId) return;

    const saveResult = async () => {
      setSaving(true);
      setSaveMessage("");

      try {
        const response = await fetch("http://127.0.0.1:5000/api/results", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            student_id: studentId,
            test_type: `Aptitude - ${category}`,
            score: score,
            total_questions: questions.length
          })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not save result");
        }

        setSaveMessage("Result saved successfully!");
      } catch (error) {
        setSaveMessage("Could not save result. Please try again.");
      } finally {
        setSaving(false);
      }
    };

    saveResult();
  }, [finished, category, studentId]);

  return (
    <div className="aptitude-page">
      <button onClick={onBack}>← Dashboard</button>

      <h1>Aptitude Practice</h1>

      {!category ? (
        <div>
          <h2>Select a Category</h2>

          {Object.keys(questionData).map(name => (
            <div key={name}>
              <button onClick={() => startCategory(name)}>
                {name}
              </button>
            </div>
          ))}
        </div>
      ) : finished ? (
        <div>
          <h2>Test Completed!</h2>
          <h3>{category}</h3>
          <h2>Your Score: {score} / {questions.length}</h2>
          <h3>Percentage: {percentage}%</h3>

          <p>
            {percentage >= 80
              ? "Excellent performance!"
              : percentage >= 50
              ? "Good effort! Keep practising."
              : "Keep learning and try again!"}
          </p>

          {timeLeft === 0 && <p>Time is up!</p>}

          {saving && <p>Saving your result...</p>}
          {saveMessage && <p>{saveMessage}</p>}

          <button onClick={() => startCategory(category)}>
            Retake Test
          </button>

          <button onClick={backToCategories}>
            Choose Another Category
          </button>
        </div>
      ) : (
        <div>
          <h2>{category}</h2>

          <h3>Time Remaining: {formatTime(timeLeft)}</h3>

          <p>
            Question {current + 1} of {questions.length}
          </p>

          <progress
            value={current + (submitted ? 1 : 0)}
            max={questions.length}
          />

          <h3>{questions[current].question}</h3>

          {questions[current].options.map((option, index) => (
            <div key={index}>
              <label>
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={selected === option}
                  disabled={submitted}
                  onChange={() => setSelected(option)}
                />
                {option}
              </label>
            </div>
          ))}

          {submitted && (
            <h3>
              {selected === questions[current].answer
                ? "Correct Answer!"
                : `Incorrect! Correct answer: ${questions[current].answer}`}
            </h3>
          )}

          {!submitted ? (
            <button onClick={handleSubmit} disabled={!selected}>
              Submit Answer
            </button>
          ) : (
            <button onClick={handleNext}>
              {current === questions.length - 1
                ? "Finish Test"
                : "Next Question"}
            </button>
          )}

          <br /><br />

          <button onClick={backToCategories}>
            Back to Categories
          </button>
        </div>
      )}
    </div>
  );
}

export default Aptitude;
