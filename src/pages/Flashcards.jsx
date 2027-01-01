import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Flashcards.css";

function Flashcards() {
  const navigate = useNavigate();

  const [flippedCards, setFlippedCards] = useState({});
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [flashcards, setFlashcards] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFlashcards = async () => {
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

        const [cardsResponse, subjectsResponse] = await Promise.all([
          fetch("https://project1-production-0f66f625.up.railway.app/api/flashcards", { headers }),
          fetch("https://project1-production-0f66f625.up.railway.app/api/subjects", { headers }),
        ]);

        const cardsData = await cardsResponse.json();
        const subjectsData = await subjectsResponse.json();

        if (!cardsResponse.ok) {
          throw new Error(
            cardsData.message || "Failed to load flashcards."
          );
        }

        if (!subjectsResponse.ok) {
          throw new Error(
            subjectsData.message || "Failed to load subjects."
          );
        }

        setFlashcards(cardsData);
        setSubjects(subjectsData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchFlashcards();
  }, [navigate]);

  const handleSubjectChange = (e) => {
    setSelectedSubject(e.target.value);
    setFlippedCards({});
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  const filteredCards =
    selectedSubject === "All"
      ? flashcards
      : flashcards.filter(
          (card) => card.subject === selectedSubject
        );

  return (
    <div className="flashcards-page">
      <aside className="flashcards-sidebar">
        <Link to="/" className="sidebar-logo">
          Quizzy<span>.</span>
        </Link>

        <nav className="sidebar-menu">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/subjects">My Subjects</Link>
          <Link to="/quizzes">Quizzes</Link>
          <Link to="/flashcards" className="active">
            Flashcards
          </Link>
          <Link to="/progress">Progress</Link>
        </nav>

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </aside>

      <main className="flashcards-main">
        <header className="flashcards-header">
          <div>
            <h1>Flashcards</h1>
            <p>Review and memorize your lessons easily.</p>
          </div>

          <Link to="/subjects" className="browse-subjects-btn">
            Browse Subjects
          </Link>
        </header>

        <section className="flashcards-info">
          <div>
            <h3>{flashcards.length}</h3>
            <p>Total Flashcards</p>
          </div>

          <div>
            <h3>{subjects.length}</h3>
            <p>Available Subjects</p>
          </div>

          <div>
            <h3>Learn</h3>
            <p>At Your Own Pace</p>
          </div>
        </section>

        <div className="study-header">
          <div>
            <h2>Choose a Flashcard</h2>
            <p>Select any card to reveal its answer.</p>
          </div>

          <select
            value={selectedSubject}
            onChange={handleSubjectChange}
          >
            <option value="All">All Subjects</option>

            {subjects.map((subject) => (
              <option key={subject.id} value={subject.name}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="no-flashcards">Loading flashcards...</p>
        ) : error ? (
          <p className="no-flashcards">{error}</p>
        ) : (
          <div className="flashcards-grid">
            {filteredCards.length > 0 ? (
              filteredCards.map((card) => (
                <div
                  className={`flashcard-item ${
                    flippedCards[card.id] ? "flipped" : ""
                  }`}
                  key={card.id}
                  onClick={() =>
                    setFlippedCards((prev) => ({
                      ...prev,
                      [card.id]: !prev[card.id],
                    }))
                  }
                >
                  <span className="flashcard-label">
                    {flippedCards[card.id] ? "ANSWER" : "QUESTION"}
                  </span>

                  <h3>
                    {flippedCards[card.id]
                      ? card.answer
                      : card.question}
                  </h3>

                  <p>
                    Click to{" "}
                    {flippedCards[card.id]
                      ? "see question"
                      : "reveal answer"}
                  </p>
                </div>
              ))
            ) : (
              <p className="no-flashcards">
                No flashcards available.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Flashcards;