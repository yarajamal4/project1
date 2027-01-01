import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "./QuizAttempt.css";

function QuizAttempt() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Load quiz from database
  useEffect(() => {
    const fetchQuiz = async () => {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `https://project1-production-0f66f625.up.railway.app/api/quizzes/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load quiz.");
        }

        setQuiz(data);
        setQuestions(data.questions || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id, navigate]);

  const handleAnswer = (optionIndex) => {
    const questionId = questions[currentQuestion].id;

    setSelectedAnswers((previous) => ({
      ...previous,
      [questionId]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((previous) => previous + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);
    }
  };

  // Submit answers to backend
  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length !== questions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }

    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await fetch(
        `https://project1-production-0f66f625.up.railway.app/api/quizzes/${id}/submit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            answers: selectedAnswers,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to submit quiz.");
      }

      navigate("/quiz-results", {
        state: {
          attemptId: data.attemptId,
        },
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="quiz-not-found">
        <h2>Loading Quiz...</h2>
        <p>Please wait while we load your questions.</p>
      </div>
    );
  }

  if (error && !quiz) {
    return (
      <div className="quiz-not-found">
        <h2>Unable to Load Quiz</h2>
        <p>{error}</p>
        <Link to="/quizzes">Back to Quizzes</Link>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="quiz-not-found">
        <h2>Quiz Not Found</h2>
        <Link to="/quizzes">Back to Quizzes</Link>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="attempt-page">
      <header className="attempt-header">
        <Link to="/quizzes" className="back-link">
          ← Back to Quizzes
        </Link>

        <div className="attempt-brand">Quizzy</div>

        <span className="question-counter">
          {currentQuestion + 1} / {questions.length}
        </span>
      </header>

      <main className="attempt-container">
        <div className="attempt-heading">
          <span className="attempt-subject">
            {quiz.subject}
          </span>

          <h1>{quiz.title}</h1>

          <p>
            Read each question carefully and choose the correct answer.
          </p>
        </div>

        <div className="attempt-progress">
          <div className="progress-info">
            <span>Quiz Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <section className="question-card">
          <div className="question-number">
            QUESTION {currentQuestion + 1}
          </div>

          <h2>{question.question}</h2>

          <div className="answer-options">
            {question.options.map((option, index) => (
              <button
                key={index}
                type="button"
                className={`answer-option ${
                  selectedAnswers[question.id] === index
                    ? "selected"
                    : ""
                }`}
                onClick={() => handleAnswer(index)}
              >
                <span className="option-letter">
                  {String.fromCharCode(65 + index)}
                </span>

                <span>{option}</span>
              </button>
            ))}
          </div>
        </section>

        {error && (
          <p className="quiz-error">{error}</p>
        )}

        <div className="attempt-navigation">
          <button
            className="previous-btn"
            onClick={handlePrevious}
            disabled={currentQuestion === 0 || submitting}
          >
            Previous
          </button>

          <span className="answered-count">
            {answeredCount} of {questions.length} answered
          </span>

          {currentQuestion === questions.length - 1 ? (
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Quiz"}
            </button>
          ) : (
            <button
              className="next-btn"
              onClick={handleNext}
              disabled={submitting}
            >
              Next Question →
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default QuizAttempt;