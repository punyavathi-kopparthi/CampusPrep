
import { useState } from "react";
import "./Login.css";

function Login({ onLogin, onBack, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter email and password.");
      return;
    }

    if (role === "Faculty") {
      setError(
        "Faculty access is available through the Faculty Demo page using your faculty access key."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      if (!data.student || !data.token) {
        throw new Error("Login response is incomplete. Please try again.");
      }

      sessionStorage.setItem("campusprep_token", data.token);

      onLogin(data.student, data.token);

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">

        <h2>Welcome Back!</h2>
        <p>Login to continue your CampusPrep journey.</p>

        <div className="role-selection">
          <button
            type="button"
            className={role === "Student" ? "active" : ""}
            onClick={() => {
              setRole("Student");
              setError("");
            }}
          >
            Student
          </button>

          <button
            type="button"
            className={role === "Faculty" ? "active" : ""}
            onClick={() => {
              setRole("Faculty");
              setError("");
            }}
          >
            Faculty
          </button>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="register-link">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={onRegister}
          >
            Register
          </button>
        </p>

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          Back to Home
        </button>

      </div>
    </div>
  );
}

export default Login;
