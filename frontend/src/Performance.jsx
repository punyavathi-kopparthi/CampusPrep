
import { useEffect, useState } from "react";
import { apiFetch } from "./api";

function Performance({ onBack }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/results");
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Unable to load performance.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  const totalTests = results.length;

  const averageScore =
    totalTests > 0
      ? (
          results.reduce(
            (sum, result) => sum + Number(result.percentage || 0),
            0
          ) / totalTests
        ).toFixed(2)
      : "0.00";

  const aptitudeResults = results.filter((result) =>
    String(result.test_type).toLowerCase().includes("aptitude")
  );

  const technicalResults = results.filter((result) =>
    String(result.test_type).toLowerCase().includes("technical")
  );

  const calculateAverage = (items) => {
    if (items.length === 0) return "0.00";

    return (
      items.reduce(
        (sum, result) => sum + Number(result.percentage || 0),
        0
      ) / items.length
    ).toFixed(2);
  };

  return (
    <div className="performance-container">
      <div className="performance-header">
        <h2>Performance Dashboard</h2>
        <p>Track your learning progress and test results.</p>

        <button type="button" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      {loading && <p>Loading performance...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && !error && (
        <>
          <div className="performance-stats">
            <div className="stat-card">
              <h3>Tests Attempted</h3>
              <p>{totalTests}</p>
            </div>

            <div className="stat-card">
              <h3>Average Score</h3>
              <p>{averageScore}%</p>
            </div>

            <div className="stat-card">
              <h3>Aptitude Average</h3>
              <p>{calculateAverage(aptitudeResults)}%</p>
            </div>

            <div className="stat-card">
              <h3>Technical Average</h3>
              <p>{calculateAverage(technicalResults)}%</p>
            </div>
          </div>

          <div className="performance-history">
            <h3>Test History</h3>

            {results.length === 0 ? (
              <p>No test results available. Attempt a test to see your progress.</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Score</th>
                      <th>Total Questions</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>

                  <tbody>
                    {results.map((result) => (
                      <tr key={result.id}>
                        <td>{result.test_type}</td>
                        <td>{result.score}</td>
                        <td>{result.total_questions}</td>
                        <td>{Number(result.percentage).toFixed(2)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Performance;
