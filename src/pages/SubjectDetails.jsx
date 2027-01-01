import React, { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import "./SubjectDetails.css";

function SubjectDetails() {
  const { id } = useParams();

  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setSubject(null);
    setError("");

    fetch(
      `https://project1-production-0f66f625.up.railway.app/api/subjects/${id}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(async (response) => {
        const body = await response.json();
        if (response.status === 401) return navigate("/login");
        if (!response.ok) throw new Error(body.message);
        setSubject({ ...body, topics: body.topics || [] });
      })
      .catch((err) => setError(err.message || "Failed to load subject."));
  }, [id, navigate]);

  if (!subject) {
    return (
      <div className="subject-not-found">
        <h2>{error || "Loading..."}</h2>
        <Link to="/subjects">Back to My Subjects</Link>
      </div>
    );
  }

  return (
    <div className="subject-details-page">
      <Sidebar />

      {/* Main Content */}
      <main className="subject-details-main">
        {/* Header */}
        <header className="details-header">
          <div>
            <p className="details-eyebrow">YOUR LEARNING SPACE</p>
            <h1>Subject Details</h1>
          </div>

          <Link to="/subjects" className="back-subjects">
            ← Back to Subjects
          </Link>
        </header>

        {/* Subject Banner */}
        <section className="subject-banner">
          <div className={`details-subject-icon ${subject.color}`}>
            {subject.icon}
          </div>

          <div className="subject-banner-info">
            <span className="details-category">{subject.category}</span>

            <h2>{subject.name}</h2>

            <p>{subject.description}</p>
          </div>
        </section>

        {/* Statistics */}
        <section className="details-stats">
          <div className="details-stat-card">
            <span>📝</span>
            <div>
              <h3>{subject.quizzes}</h3>
              <p>Available Quizzes</p>
            </div>
          </div>

          <div className="details-stat-card">
            <span>▤</span>
            <div>
              <h3>{subject.flashcards}</h3>
              <p>Flashcards</p>
            </div>
          </div>

          <div className="details-stat-card">
            <span>🎯</span>
            <div>
              <h3>{subject.progress}%</h3>
              <p>Learning Progress</p>
            </div>
          </div>
        </section>

        {/* Progress */}
        <section className="details-progress-card">
          <div className="details-section-heading">
            <div>
              <h2>Your Progress</h2>
              <p>Keep going! You are making progress.</p>
            </div>

            <strong>{subject.progress}%</strong>
          </div>

          <div className="details-progress-track">
            <div
              className={`details-progress-fill ${subject.color}`}
              style={{ width: `${subject.progress}%` }}
            ></div>
          </div>
        </section>

        {/* Topics */}
        <section className="details-topics-section">
          <div className="details-title">
            <h2>What You'll Learn</h2>
            <p>Explore the main topics of this subject.</p>
          </div>

          <div className="topics-grid">
            {subject.topics.map((topic, index) => (
              <div className="topic-item" key={index}>
                <span className="topic-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span>{topic}</span>

                <span className="topic-check">✓</span>
              </div>
            ))}
          </div>
        </section>

        {/* Learning Resources */}
        <section className="details-resources-section">
          <div className="details-title">
            <h2>Learning Resources</h2>
            <p>Choose how you want to study this subject.</p>
          </div>

          <div className="resources-grid">
            <div className="resource-card">
              <div className="resource-icon quiz-resource">✎</div>
              <h3>Practice Quizzes</h3>
              <p>Test your knowledge and improve your understanding.</p>
              <span>{subject.quizzes} Quizzes Available</span>

              <Link to="/quizzes" className="resource-btn">
                Explore Quizzes →
              </Link>
            </div>

            <div className="resource-card">
              <div className="resource-icon flash-resource">▤</div>
              <h3>Flashcards</h3>
              <p>Review important concepts with interactive flashcards.</p>
              <span>{subject.flashcards} Flashcards Available</span>

              <Link to="/flashcards" className="resource-btn">
                Study Flashcards →
              </Link>
            </div>
          </div>
        </section>

        <footer className="details-footer">
          © 2026 Quizzy. Study Smarter, Not Harder.
        </footer>
      </main>
    </div>
  );
}

export default SubjectDetails;
