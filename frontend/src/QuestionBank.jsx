
import { useEffect, useState } from "react";
import { apiFetch } from "./api";

function QuestionBank({ onBack }) {
  const [questions, setQuestions] = useState([]);
  const [category, setCategory] = useState("All");
  const [subject, setSubject] = useState("All");
  const [visibleAnswers, setVisibleAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/questions");
        setQuestions(data);
      } catch (err) {
        setError(err.message || "Unable to load questions.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  const categories = [
    "All",
    ...new Set(questions.map((q) => q.category).filter(Boolean))
  ];

  const subjects = [
    "All",
    ...new Set(
      questions
        .filter((q) => category === "All" || q.category === category)
        .map((q) => q.subject)
        .filter(Boolean)
    )
  ];

  const filteredQuestions = questions.filter((q) => {
    const categoryMatch =
      category === "All" || q.category === category;

    const subjectMatch =
      subject === "All" || q.subject === subject;

    return categoryMatch && subjectMatch;
  });

  const toggleAnswer = (id) => {
    setVisibleAnswers((previous) => ({
      ...previous,
      [id]: !previous[id]
    }));
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setSubject("All");
  };

  return (
    <div className="question-bank-container">
      <div className="question-bank-header">
        <h2>Question Bank</h2>
        <p>Explore questions and learn with explanations.</p>

        <button type="button" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      <div className="question-filters">
        <div>
          <label>Category</label>
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Subject</label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            {subjects.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p>Loading questions...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <p className="question-count">
            Questions available: {filteredQuestions.length}
          </p>

          {filteredQuestions.length === 0 ? (
            <p>No questions available for this selection.</p>
          ) : (
            <div className="question-list">
              {filteredQuestions.map((q, index) => (
                <div className="question-card" key={q.id}>
                  <h3>
                    Question {index + 1}
                  </h3>

                  <p className="question-text">
                    {q.question}
                  </p>

                  <div className="question-options">
                    <p>A. {q.option_a}</p>
                    <p>B. {q.option_b}</p>
                    <p>C. {q.option_c}</p>
                    <p>D. {q.option_d}</p>
                  </div>

                  <p className="question-subject">
                    {q.category} | {q.subject}
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleAnswer(q.id)}
                  >
                    {visibleAnswers[q.id]
                      ? "Hide Answer"
                      : "Show Answer"}
                  </button>

                  {visibleAnswers[q.id] && (
                    <div className="answer-section">
                      <p>
                        <strong>Correct Answer:</strong>{" "}
                        {q.correct_answer}
                      </p>

                      <p>
                        <strong>Explanation:</strong>{" "}
                        {q.explanation || "No explanation available."}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default QuestionBank;
