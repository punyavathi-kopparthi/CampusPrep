
import { useState } from "react";


function Faculty({ onBack }) {
  const [facultyKey, setFacultyKey] = useState("");
  const [category, setCategory] = useState("Technical");
  const [subject, setSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("A");
  const [explanation, setExplanation] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!facultyKey.trim()) {
      setError("Enter the faculty access key.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Faculty-Key": facultyKey
        },
        body: JSON.stringify({
          category,
          subject,
          question,
          option_a: optionA,
          option_b: optionB,
          option_c: optionC,
          option_d: optionD,
          correct_answer: correctAnswer,
          explanation
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to add question.");
      }

      setMessage("Question added successfully!");

      setSubject("");
      setQuestion("");
      setOptionA("");
      setOptionB("");
      setOptionC("");
      setOptionD("");
      setCorrectAnswer("A");
      setExplanation("");

    } catch (err) {
      setError(err.message || "Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="faculty-container">
      <div className="faculty-card">

        <h2>Faculty Question Management</h2>
        <p>Add questions to the CampusPrep question bank.</p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Faculty Access Key</label>
            <input
              type="password"
              placeholder="Enter faculty access key"
              value={facultyKey}
              onChange={(e) => setFacultyKey(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="Technical">Technical</option>
              <option value="Aptitude">Aptitude</option>
              <option value="Reasoning">Reasoning</option>
              <option value="Verbal">Verbal</option>
            </select>
          </div>

          <div className="form-group">
            <label>Subject</label>
            <input
              type="text"
              placeholder="Enter subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Question</label>
            <textarea
              placeholder="Enter question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Option A</label>
            <input
              value={optionA}
              onChange={(e) => setOptionA(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Option B</label>
            <input
              value={optionB}
              onChange={(e) => setOptionB(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Option C</label>
            <input
              value={optionC}
              onChange={(e) => setOptionC(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Option D</label>
            <input
              value={optionD}
              onChange={(e) => setOptionD(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Correct Answer</label>
            <select
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
            >
              <option value="A">Option A</option>
              <option value="B">Option B</option>
              <option value="C">Option C</option>
              <option value="D">Option D</option>
            </select>
          </div>

          <div className="form-group">
            <label>Explanation</label>
            <textarea
              placeholder="Enter explanation"
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
            />
          </div>

          {message && (
            <p className="success-message" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Question"}
          </button>

        </form>

        <button type="button" onClick={onBack}>
          Back to Dashboard
        </button>

      </div>
    </div>
  );
}

export default Faculty;
