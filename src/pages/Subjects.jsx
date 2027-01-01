import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Subjects.css";

function Subjects() {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch subjects from backend
  useEffect(() => {
    const fetchSubjects = async () => {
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

        const response = await fetch(
          "https://project1-production-0f66f625.up.railway.app/api/subjects",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load subjects.");
        }

        setSubjects(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [navigate]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  // Get categories dynamically
  const filters = [
    "All",
    ...new Set(subjects.map((subject) => subject.category || "General")),
  ];

  // Search and filter subjects
  const filteredSubjects = subjects.filter((subject) => {
    const matchesSearch = subject.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "All" ||
      (subject.category || "General") === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Calculate summary
  const totalQuizzes = subjects.reduce(
    (total, subject) => total + Number(subject.quizzes || 0),
    0
  );

  const totalFlashcards = subjects.reduce(
    (total, subject) => total + Number(subject.flashcards || 0),
    0
  );

  return (
    <div className="subjects-page">
      {/* Sidebar */}
      <aside className="subjects-sidebar">
        <Link to="/" className="subjects-logo">
          Quizzy<span>.</span>
        </Link>

        <p className="subjects-menu-label">MENU</p>

        <nav className="subjects-nav">
          <Link to="/dashboard" className="subjects-nav-link">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/subjects" className="subjects-nav-link active">
            <span>📚</span> My Subjects
          </Link>

          <Link to="/quizzes" className="subjects-nav-link">
            <span>✎</span> Quizzes
          </Link>

          <Link to="/flashcards" className="subjects-nav-link">
            <span>▤</span> Flashcards
          </Link>

          <Link to="/progress" className="subjects-nav-link">
            <span>▥</span> My Progress
          </Link>
        </nav>

        <div className="subjects-sidebar-bottom">
          <button
            type="button"
            className="subjects-nav-link logout-link"
            onClick={handleLogout}
          >
            <span>↪</span> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="subjects-main">
        {/* Header */}
        <header className="subjects-header">
          <div>
            <p className="subjects-eyebrow">YOUR LEARNING SPACE</p>
            <h1>My Subjects</h1>
            <p className="subjects-header-text">
              Explore your subjects and continue your learning journey.
            </p>
          </div>

          <Link to="/dashboard" className="back-dashboard">
            ← Dashboard
          </Link>
        </header>

        {/* Summary */}
        <section className="subjects-summary">
          <div>
            <span className="summary-icon">📚</span>
            <div>
              <h3>{subjects.length}</h3>
              <p>Total Subjects</p>
            </div>
          </div>

          <div>
            <span className="summary-icon">📝</span>
            <div>
              <h3>{totalQuizzes}</h3>
              <p>Available Quizzes</p>
            </div>
          </div>

          <div>
            <span className="summary-icon">▤</span>
            <div>
              <h3>{totalFlashcards}</h3>
              <p>Flashcards</p>
            </div>
          </div>
        </section>

        {/* Search and Filters */}
        <section className="subjects-controls">
          <div className="subjects-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search for a subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="subjects-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={
                  activeFilter === filter ? "filter-btn active" : "filter-btn"
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {/* Subjects Grid */}
        <section className="subjects-list-section">
          <div className="subjects-list-heading">
            <div>
              <h2>All Subjects</h2>
              <p>{filteredSubjects.length} subjects found</p>
            </div>
          </div>

          {loading ? (
            <div className="subjects-empty">
              <h3>Loading subjects...</h3>
              <p>Please wait while we load your learning materials.</p>
            </div>
          ) : error ? (
            <div className="subjects-empty">
              <span>⚠️</span>
              <h3>Unable to load subjects</h3>
              <p>{error}</p>
            </div>
          ) : filteredSubjects.length > 0 ? (
            <div className="subjects-cards-grid">
              {filteredSubjects.map((subject) => (
                <article className="subject-item-card" key={subject.id}>
                  <div className="subject-item-top">
                    <div
                      className={`subject-item-icon ${subject.color || "purple"}`}
                    >
                      {subject.icon || "📘"}
                    </div>

                    <span className="subject-category">
                      {subject.category || "General"}
                    </span>
                  </div>

                  <h3>{subject.name}</h3>

                  <p className="subject-description">
                    {subject.description}
                  </p>

                  <div className="subject-resources">
                    <span>📝 {subject.quizzes || 0} Quizzes</span>
                    <span>▤ {subject.flashcards || 0} Flashcards</span>
                  </div>

                  <div className="subject-progress-heading">
                    <span>Learning Progress</span>
                    <strong>{subject.progress || 0}%</strong>
                  </div>

                  <div className="subject-progress-track">
                    <div
                      className={`subject-progress-fill ${subject.color || "purple"}`}
                      style={{
                        width: `${subject.progress || 0}%`,
                      }}
                    ></div>
                  </div>

                  <Link
                    to={`/subjects/${subject.id}`}
                    className="open-subject-btn"
                  >
                    View Subject <span>→</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="subjects-empty">
              <span>🔍</span>
              <h3>No subjects found</h3>
              <p>Try another search or choose a different category.</p>

              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>

        <footer className="subjects-footer">
          ©️ 2026 Quizzy. Study Smarter, Not Harder.
        </footer>
      </main>
    </div>
  );
}

export default Subjects;