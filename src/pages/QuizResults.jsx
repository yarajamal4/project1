import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./QuizResults.css";

function QuizResults() {
  const location = useLocation();
  const navigate = useNavigate();

  const attemptId = location.state?.attemptId;

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResult = async () => {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      if (!attemptId) {
        setError("No quiz result found. Please complete a quiz first.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `https://project1-production-0f66f625.up.railway.app/api/results/${attemptId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load results.");
        }

        setResult(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId, navigate]);

  if (loading) {
    return (
      <div className="result-not-found">
        <h2>Loading Results...</h2>
        <p>Please wait while we calculate your result.</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="result-not-found">
        <h2>No Quiz Results Found</h2>
        <p>{error || "Please complete a quiz first."}</p>
        <Link to="/quizzes">Back to Quizzes</Link>
      </div>
    );
  }

  const score = Number(result.score);
  const total = Number(result.total_questions);
  const percentage = Number(result.percentage);
  const incorrect = total - score;

  let message = "Keep practicing! You can do better.";

  if (percentage >= 90) {
    message = "Excellent work! You did an amazing job.";
  } else if (percentage >= 70) {
    message = "Great job! You have a good understanding.";
  } else if (percentage >= 50) {
    message = "Good effort! Keep improving your skills.";
  }

  const handleTryAgain = () => {
    navigate(`/quiz/${result.quiz_id}`);
  };

  return (
    <div className="results-page">
      <header className="results-header">
        <Link to="/dashboard" className="results-logo">
          Quizzy
        </Link>

        <Link to="/quizzes" className="results-back">
          Back to Quizzes
        </Link>
      </header>

      <main className="results-container">
        <div className="results-icon">✓</div>

        <span className="results-label">QUIZ COMPLETED</span>

        <h1>Quiz Results</h1>
        <p className="results-subtitle">{result.title}</p>

        <section className="score-card">
          <p>Your Final Score</p>

          <div className="score-circle">
            <div>
              <strong>{percentage}%</strong>
              <span>Score</span>
            </div>
          </div>

          <h2>{message}</h2>

          <p className="score-description">
            You answered {score} out of {total} questions correctly.
          </p>
        </section>

        <section className="result-stats">
          <div className="result-stat correct-stat">
            <span className="stat-symbol">✓</span>
            <strong>{score}</strong>
            <p>Correct Answers</p>
          </div>

          <div className="result-stat incorrect-stat">
            <span className="stat-symbol">✕</span>
            <strong>{incorrect}</strong>
            <p>Incorrect Answers</p>
          </div>

          <div className="result-stat total-stat">
            <span className="stat-symbol">≡</span>
            <strong>{total}</strong>
            <p>Total Questions</p>
          </div>
        </section>
         <section>
  <h2>Review Your Mistakes</h2>
  {result.answers.every((a) => a.is_correct) && (
    <p>All answers are correct!</p>
  )}
  {result.answers
    .filter((a) => !a.is_correct)
    .map((a) => (
      <div
        key={a.id}
        style={{
          textAlign: "left",
          border: "1px solid #ddd",
          borderRadius: 12,
          padding: 16,
          marginBottom: 12,
        }}
      >
        <strong>{a.question_text}</strong>
        <p style={{ color: "crimson" }}>
          ✕ Your answer: {a.selected_answer ?? "Not answered"}
        </p>
        <p style={{ color: "green" }}>
          ✓ Correct answer: {a.correct_answer}
        </p>
      </div>
    ))}
</section>
        <div className="result-actions">
          <button className="try-again-btn" onClick={handleTryAgain}>
            Try Again
          </button>

          <Link to="/quizzes" className="all-quizzes-btn">
            Explore More Quizzes
          </Link>
        </div>

        <p className="results-footer">
          Keep learning, keep growing!
        </p>
      </main>
    </div>
  );
}

export default QuizResults;