
import { useState } from "react";
import { apiFetch } from "./api";


function PracticeMode({ onBack }) {
  const [category, setCategory] = useState("Aptitude");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const startPractice = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    setAnswers({});
    setSubmitted(false);

    try {
      const data = await apiFetch(
        `/api/practice/questions?category=${encodeURIComponent(category)}`
      );

      if (!Array.isArray(data) || data.length === 0) {
        setQuestions([]);
        setError("No questions available in this category.");
      } else {
        setQuestions(data);
      }
    } catch (err) {
      setError(err.message || "Unable to load questions.");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer
    }));
  };

  const submitPractice = async () => {
    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await apiFetch("/api/practice/submit", {
        method: "POST",
        body: JSON.stringify({ answers })
      });

      setResult(data);
      setSubmitted(true);

      // Save the result to the authenticated student's history.
      await apiFetch("/api/results", {
        method: "POST",
        body: JSON.stringify({
          test_type: "Practice Mode",
          score: data.score,
          total_questions: data.total_questions
        })
      });
    } catch (err) {
      setError(err.message || "Unable to submit practice test.");
    } finally {
      setLoading(false);
    }
  };

  const restartPractice = () => {
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setError("");
    setSubmitted(false);
  };

  return (
    <div className="practice-container">
      <div className="practice-header">
        <h2>Student Practice Mode</h2>
        <p>Improve your skills through question-based practice.</p>

        <button type="button" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      {!questions.length && !loading && (
        <div className="practice-selection">
          <h3>Select Practice Category</h3>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Aptitude">Aptitude</option>
            <option value="Technical">Technical</option>
            <option value="Reasoning">Reasoning</option>
            <option value="Verbal">Verbal</option>
          </select>

          <button type="button" onClick={startPractice}>
            Start Practice
          </button>
        </div>
      )}

      {loading && <p>Loading...</p>}

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {questions.length > 0 && !submitted && (
        <div className="practice-questions">
          <h3>{category} Questions</h3>

          <p>
            Answered: {Object.keys(answers).length} / {questions.length}
          </p>

          {questions.map((q, index) => (
            <div className="practice-question-card" key={q.id}>
              <h4>
                {index + 1}. {q.question}
              </h4>

              {["A", "B", "C", "D"].map((option) => {
                const optionText = q[`option_${option.toLowerCase()}`];

                return (
                  <label
                    key={option}
                    className="practice-option"
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={option}
                      checked={answers[q.id] === option}
                      onChange={() => handleAnswer(q.id, option)}
                    />
                    {option}. {optionText}
                  </label>
                );
              })}
            </div>
          ))}

          <button
            type="button"
            onClick={submitPractice}
            disabled={loading}
          >
            Submit Practice
          </button>
        </div>
      )}

      {submitted && result && (
        <div className="practice-result">
          <h3>Practice Completed!</h3>

          <p>
            Score: {result.score} / {result.total_questions}
          </p>

          <p>
            Percentage: {result.percentage}%
          </p>

          <h3>Answer Review</h3>

          {result.review?.map((item, index) => (
            <div className="practice-review-card" key={item.id}>
              <p>
                <strong>{index + 1}. {item.question}</strong>
              </p>

              <p>Your Answer: {item.selected_answer || "Not answered"}</p>

              <p>Correct Answer: {item.correct_answer}</p>

              <p>
                Result: {item.is_correct ? "Correct" : "Incorrect"}
              </p>

              <p>
                Explanation: {item.explanation || "No explanation available."}
              </p>
            </div>
          ))}

          <button type="button" onClick={restartPractice}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

export default PracticeMode;
