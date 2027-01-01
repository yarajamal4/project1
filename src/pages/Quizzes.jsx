import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Quizzes.css";

function Quizzes() {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [quizzes, setQuizzes] = useState([]);
  const [completed, setCompleted] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchQuizzes = async () => {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [quizResponse, progressResponse] = await Promise.all([
          fetch("https://project1-production-0f66f625.up.railway.app/api/quizzes", { headers }),
          fetch("https://project1-production-0f66f625.up.railway.app/api/results/progress", { headers }),
        ]);

        const quizData = await quizResponse.json();
        const progressData = await progressResponse.json();

        if (!quizResponse.ok) {
          throw new Error(quizData.message || "Failed to load quizzes.");
        }

        if (!progressResponse.ok) {
          throw new Error(
            progressData.message || "Failed to load quiz progress."
          );
        }

        setQuizzes(quizData);
        setCompleted(progressData.completed || 0);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  const subjects = [
    "All",
    ...new Set(quizzes.map((quiz) => quiz.subject || "General")),
  ];

  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch =
      quiz.title.toLowerCase().includes(search.toLowerCase()) ||
      (quiz.subject || "").toLowerCase().includes(search.toLowerCase());

    const matchesSubject =
      selectedSubject === "All" ||
      (quiz.subject || "General") === selectedSubject;

    return matchesSearch && matchesSubject;
  });

  const available = quizzes.length;

  return (
    <div className="quizzes-page">
      <aside className="quizzes-sidebar">
        <Link to="/" className="quizzes-logo">
          Quizzy<span>.</span>
        </Link>

        <p className="quizzes-menu-label">MENU</p>

        <nav className="quizzes-nav">
          <Link to="/dashboard" className="quizzes-nav-link">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/subjects" className="quizzes-nav-link">
            <span>📚</span> My Subjects
          </Link>

          <Link to="/quizzes" className="quizzes-nav-link active">
            <span>✎</span> Quizzes
          </Link>

          <Link to="/flashcards" className="quizzes-nav-link">
            <span>▤</span> Flashcards
          </Link>

          <Link to="/progress" className="quizzes-nav-link">
            <span>▥</span> My Progress
          </Link>
        </nav>

        <div className="quizzes-sidebar-bottom">
          <button
            type="button"
            className="quizzes-nav-link logout-link"
            onClick={handleLogout}
          >
            <span>↪</span> Log Out
          </button>
        </div>
      </aside>

      <main className="quizzes-main">
        <header className="quizzes-header">
          <div>
            <p className="quizzes-eyebrow">TEST YOUR KNOWLEDGE</p>
            <h1>Quizzes</h1>
            <p className="quizzes-header-text">
              Challenge yourself and track your learning journey.
            </p>
          </div>

          <Link to="/dashboard" className="quizzes-back">
            ← Dashboard
          </Link>
        </header>

        <section className="quizzes-stats">
          <div className="quiz-stat-card">
            <span className="quiz-stat-icon purple">📝</span>
            <div>
              <h3>{quizzes.length}</h3>
              <p>Total Quizzes</p>
            </div>
          </div>

          <div className="quiz-stat-card">
            <span className="quiz-stat-icon green">✓</span>
            <div>
              <h3>{completed}</h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="quiz-stat-card">
            <span className="quiz-stat-icon orange">⏳</span>
            <div>
              <h3>{available}</h3>
              <p>Available</p>
            </div>
          </div>
        </section>

        <section className="quizzes-controls">
          <div className="quizzes-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search quizzes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
          >
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject === "All" ? "All Subjects" : subject}
              </option>
            ))}
          </select>
        </section>

        <section className="quizzes-list-section">
          <div className="quizzes-list-heading">
            <div>
              <h2>Available Quizzes</h2>
              <p>{filteredQuizzes.length} quizzes found</p>
            </div>
          </div>

          {loading ? (
            <div className="quizzes-empty">
              <h3>Loading quizzes...</h3>
              <p>Please wait while we load your quizzes.</p>
            </div>
          ) : error ? (
            <div className="quizzes-empty">
              <span>⚠️</span>
              <h3>Unable to load quizzes</h3>
              <p>{error}</p>
            </div>
          ) : filteredQuizzes.length > 0 ? (
            <div className="quizzes-grid">
              {filteredQuizzes.map((quiz) => (
                <article className="quiz-card" key={quiz.id}>
                  <div className="quiz-card-top">
                    <div className={`quiz-card-icon ${quiz.color || "purple"}`}>
                      {quiz.icon || "📝"}
                    </div>

                    <span
                      className={`difficulty ${(quiz.difficulty || "Easy").toLowerCase()}`}
                    >
                      {quiz.difficulty || "Easy"}
                    </span>
                  </div>

                  <span className="quiz-subject">
                    {quiz.subject || "General"}
                  </span>

                  <h3>{quiz.title}</h3>

                  <div className="quiz-information">
                    <span>❓ {quiz.questions || 0} Questions</span>
                    <span>⏱ {quiz.duration || 0} Minutes</span>
                  </div>

                  <div className="quiz-card-bottom">
                    <span className="quiz-status">
                      <span></span> Available
                    </span>

                    <Link
                      to={`/quiz/${quiz.id}`}
                      className="start-quiz-btn"
                    >
                      Start Quiz →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="quizzes-empty">
              <span>🔍</span>
              <h3>No quizzes found</h3>
              <p>Try searching for another quiz or subject.</p>

              <button
                onClick={() => {
                  setSearch("");
                  setSelectedSubject("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>

        <footer className="quizzes-footer">
          ©️ 2026 Quizzy. Study Smarter, Not Harder.
        </footer>
      </main>
    </div>
  );
}

export default Quizzes;