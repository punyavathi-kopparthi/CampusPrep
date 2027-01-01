
import { useState, useEffect, useRef } from 'react';
import { apiFetch } from './api';

function Technical({ onBack, studentId }) {
  const questionData = {
    "C Programming": [
      { question: "Who developed the C programming language?", options: ["James Gosling", "Dennis Ritchie", "Bjarne Stroustrup", "Guido van Rossum"], answer: "Dennis Ritchie", explanation: "Dennis Ritchie developed C at Bell Labs." },
      { question: "Which symbol ends a statement in C?", options: [".", ":", ";", ","], answer: ";", explanation: "A semicolon terminates most C statements." },
      { question: "Which function is the starting point of a C program?", options: ["start()", "main()", "run()", "printf()"], answer: "main()", explanation: "Execution of a standard C program starts from main()." }
    ],
    "Python": [
      { question: "Which keyword is used to define a function in Python?", options: ["function", "define", "def", "fun"], answer: "def", explanation: "The def keyword defines a function in Python." },
      { question: "Which data type is immutable?", options: ["List", "Dictionary", "Set", "Tuple"], answer: "Tuple", explanation: "A tuple cannot be changed after creation." },
      { question: "What is the output of print(2 ** 3)?", options: ["6", "8", "9", "5"], answer: "8", explanation: "The ** operator performs exponentiation." }
    ],
    "Java": [
      { question: "Which keyword is used to create an object in Java?", options: ["class", "new", "this", "static"], answer: "new", explanation: "The new keyword creates an object." },
      { question: "Which method is the entry point of a Java application?", options: ["run()", "start()", "main()", "execute()"], answer: "main()", explanation: "The main method is the standard entry point." },
      { question: "Which keyword is used for inheritance in Java classes?", options: ["implements", "extends", "inherits", "super"], answer: "extends", explanation: "The extends keyword is used for class inheritance." }
    ],
    "DBMS": [
      { question: "What does DBMS stand for?", options: ["Data Backup Management System", "Database Management System", "Digital Base Management System", "Data Building Management System"], answer: "Database Management System", explanation: "DBMS is software used to manage databases." },
      { question: "Which SQL command retrieves data?", options: ["INSERT", "UPDATE", "SELECT", "DELETE"], answer: "SELECT", explanation: "SELECT retrieves records from a database." },
      { question: "What uniquely identifies a row in a table?", options: ["Foreign Key", "Primary Key", "View", "Index"], answer: "Primary Key", explanation: "A primary key uniquely identifies each row." }
    ],
    "Operating Systems": [
      { question: "Which is an example of an operating system?", options: ["Python", "Windows", "MySQL", "HTML"], answer: "Windows", explanation: "Windows is an operating system." },
      { question: "What is the full form of CPU?", options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Control Processing User"], answer: "Central Processing Unit", explanation: "CPU is the main processing unit of a computer." },
      { question: "Which algorithm is used in time-sharing systems?", options: ["Round Robin", "Binary Search", "Merge Sort", "DFS"], answer: "Round Robin", explanation: "Round Robin gives processes time slices in turn." }
    ],
    "Computer Networks": [
      { question: "What does LAN stand for?", options: ["Large Area Network", "Local Area Network", "Long Access Network", "Linked Application Network"], answer: "Local Area Network", explanation: "LAN connects devices within a limited area." },
      { question: "Which protocol is used to browse websites securely?", options: ["FTP", "HTTP", "HTTPS", "SMTP"], answer: "HTTPS", explanation: "HTTPS provides encrypted web communication." },
      { question: "How many layers are in the OSI model?", options: ["4", "5", "6", "7"], answer: "7", explanation: "The OSI reference model contains seven layers." }
    ]
  };

  const [subject, setSubject] = useState("");
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState("");
  const [score, setScore] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  const resultSaved = useRef(false);
  const questions = subject ? questionData[subject] : [];

  const startSubject = (name) => {
    resultSaved.current = false;
    setSubject(name);
    setCurrent(0);
    setSelected("");
    setScore(0);
    setSubmitted(false);
    setFinished(false);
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

  const backToSubjects = () => {
    setSubject("");
    setCurrent(0);
    setSelected("");
    setScore(0);
    setSubmitted(false);
    setFinished(false);
    setSaveMessage("");
  };

  const percentage = questions.length
    ? Math.round((score / questions.length) * 100)
    : 0;

  useEffect(() => {
    if (!finished || !subject || resultSaved.current) return;

    resultSaved.current = true;

    const saveResult = async () => {
      setSaving(true);
      setSaveMessage("");

      try {
        await apiFetch("/api/results", {
          method: "POST",
          body: JSON.stringify({
            test_type: `Technical - ${subject}`,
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
  }, [finished, subject, score, questions.length]);

  return (
    <div className="technical-page">
      <button onClick={onBack}>← Dashboard</button>
      <h1>Technical Practice</h1>

      {!subject ? (
        <div>
          <h2>Select a Subject</h2>
          {Object.keys(questionData).map(name => (
            <div key={name}>
              <button onClick={() => startSubject(name)}>{name}</button>
            </div>
          ))}
        </div>
      ) : finished ? (
        <div>
          <h2>Test Completed!</h2>
          <h3>{subject}</h3>
          <h2>Your Score: {score} / {questions.length}</h2>
          <h3>Percentage: {percentage}%</h3>

          {saving && <p>Saving result...</p>}
          {saveMessage && <p>{saveMessage}</p>}

          <button onClick={() => startSubject(subject)}>Retake Test</button>
          <button onClick={backToSubjects}>Choose Another Subject</button>
        </div>
      ) : (
        <div>
          <h2>{subject}</h2>
          <p>Question {current + 1} of {questions.length}</p>
          <h3>{questions[current].question}</h3>

          {questions[current].options.map((option, index) => (
            <div key={index}>
              <label>
                <input
                  type="radio"
                  name="technical-answer"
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
            <div>
              <h3>
                {selected === questions[current].answer
                  ? "Correct Answer!"
                  : `Incorrect! Correct answer: ${questions[current].answer}`}
              </h3>
              <p>Explanation: {questions[current].explanation}</p>
            </div>
          )}

          {!submitted ? (
            <button onClick={handleSubmit} disabled={!selected}>
              Submit Answer
            </button>
          ) : (
            <button onClick={handleNext}>
              {current === questions.length - 1 ? "Finish Test" : "Next Question"}
            </button>
          )}

          <br /><br />
          <button onClick={backToSubjects}>Back to Subjects</button>
        </div>
      )}
    </div>
  );
}

export default Technical;
