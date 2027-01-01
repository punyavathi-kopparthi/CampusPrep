
import { useEffect, useState } from "react";
import "./App.css";

import Login from "./Login";
import Register from "./Register";
import Aptitude from "./Aptitude";
import Technical from "./Technical";
import MockTest from "./MockTest";
import Performance from "./Performance";
import Faculty from "./Faculty";
import QuestionBank from "./QuestionBank";
import PracticeMode from "./PracticeMode";

function App() {
  const [page, setPage] = useState("home");
  const [student, setStudent] = useState(null);
  const [token, setToken] = useState(
    sessionStorage.getItem("campusprep_token")
  );
  const [apiStatus, setApiStatus] = useState("Checking backend...");

  useEffect(() => {
    fetch("http://127.0.0.1:5000/api/health")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Backend unavailable");
        }
        return response.json();
      })
      .then(() => setApiStatus("Backend Connected"))
      .catch(() => setApiStatus("Backend Disconnected"));
  }, []);

  const handleLogin = (studentData, authToken) => {
    setStudent(studentData);
    setToken(authToken);
    sessionStorage.setItem("campusprep_token", authToken);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setStudent(null);
    setToken(null);
    sessionStorage.removeItem("campusprep_token");
    setPage("home");
  };

  const goDashboard = () => setPage("dashboard");

  const modules = [
    {
      title: "Aptitude Practice",
      description: "Improve quantitative aptitude and reasoning skills.",
      page: "aptitude"
    },
    {
      title: "Technical Practice",
      description: "Prepare technical subjects and programming concepts.",
      page: "technical"
    },
    {
      title: "Mock Tests",
      description: "Evaluate your preparation with timed mock tests.",
      page: "mock"
    },
    {
      title: "Performance",
      description: "Track your test history and learning progress.",
      page: "performance"
    },
    {
      title: "Question Bank",
      description: "Explore questions with answers and explanations.",
      page: "questions"
    },
    {
      title: "Practice Mode",
      description: "Practice questions and review your answers.",
      page: "practice"
    }
  ];

  const openModule = (modulePage) => {
    setPage(modulePage);
  };

  return (
    <div className="app">

      {page === "home" && (
        <>
          <nav className="navbar">
            <h2>CampusPrep</h2>

            <div className="nav-links">
              <button onClick={() => setPage("home")}>Home</button>
              <button onClick={() => setPage("login")}>Login</button>
              <button onClick={() => setPage("register")}>Register</button>
            </div>
          </nav>

          <section className="hero-section">
            <div className="hero-content">
              <h1>Prepare Today. Succeed Tomorrow.</h1>

              <p>
                Build your aptitude, technical knowledge and confidence
                with CampusPrep.
              </p>

              <button onClick={() => setPage("register")}>
                Get Started
              </button>

              <button onClick={() => setPage("login")}>
                Student Login
              </button>

              <p className="backend-status">
                Backend Status: {apiStatus}
              </p>
            </div>
          </section>

          <section className="features-section">
            <h2>Explore CampusPrep</h2>

            <div className="features-grid">
              {modules.map((module) => (
                <div className="feature-card" key={module.page}>
                  <h3>{module.title}</h3>
                  <p>{module.description}</p>

                  <button onClick={() => setPage("login")}>
                    Explore
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="cta-section">
            <h2>Start Your Preparation Journey</h2>
            <p>Practice consistently and monitor your progress.</p>

            <button onClick={() => setPage("register")}>
              Create Account
            </button>
          </section>

          <footer className="footer">
            <p>© 2026 CampusPrep. All rights reserved.</p>

            <button onClick={() => setPage("faculty")}>
              Faculty Demo
            </button>
          </footer>
        </>
      )}

      {page === "login" && (
        <Login
          onLogin={handleLogin}
          onRegister={() => setPage("register")}
          onBack={() => setPage("home")}
        />
      )}

      {page === "register" && (
        <Register
          onLogin={() => setPage("login")}
          onBack={() => setPage("home")}
        />
      )}

      {page === "dashboard" && student && token && (
        <div className="dashboard-container">
          <div className="dashboard-header">
            <div>
              <h1>Student Dashboard</h1>
              <p>Welcome, {student.full_name}!</p>
              <p>{student.email}</p>
              <p>{student.college} | {student.department}</p>
            </div>

            <button onClick={handleLogout}>
              Logout
            </button>
          </div>

          <div className="dashboard-grid">
            {modules.map((module) => (
              <div className="dashboard-card" key={module.page}>
                <h3>{module.title}</h3>
                <p>{module.description}</p>

                <button onClick={() => openModule(module.page)}>
                  Open Module
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {page === "aptitude" && student && token && (
        <Aptitude
          studentId={student.id}
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "technical" && student && token && (
        <Technical
          studentId={student.id}
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "mock" && student && token && (
        <MockTest
          studentId={student.id}
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "performance" && student && token && (
        <Performance
          studentId={student.id}
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "questions" && student && token && (
        <QuestionBank
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "practice" && student && token && (
        <PracticeMode
          studentId={student.id}
          token={token}
          onBack={goDashboard}
        />
      )}

      {page === "faculty" && (
        <Faculty onBack={() => setPage("home")} />
      )}

    </div>
  );
}

export default App;
