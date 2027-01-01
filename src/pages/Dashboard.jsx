import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const storedUser =
    localStorage.getItem("user") || sessionStorage.getItem("user");

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  const firstName = user?.firstName || "Student";
  const avatar = firstName.charAt(0).toUpperCase();

  const [subjects, setSubjects] = useState([]);
  const [progress, setProgress] = useState({
    completed: 0,
    attempts: 0,
    average: 0,
    best: 0,
    history: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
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

        const [subjectsResponse, progressResponse] =
          await Promise.all([
            fetch("https://project1-production-0f66f625.up.railway.app/api/subjects", { headers }),
            fetch("https://project1-production-0f66f625.up.railway.app/api/results/progress", { headers }),
          ]);

        const subjectsData = await subjectsResponse.json();
        const progressData = await progressResponse.json();

        if (!subjectsResponse.ok) {
          throw new Error(
            subjectsData.message || "Failed to load subjects."
          );
        }

        if (!progressResponse.ok) {
          throw new Error(
            progressData.message || "Failed to load progress."
          );
        }

        setSubjects(subjectsData);
        setProgress(progressData);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    navigate("/login");
  };

  const totalQuizzes = subjects.reduce(
    (total, subject) => total + Number(subject.quizzes || 0),
    0
  );

  const activities = progress.history.slice(0, 5);

  return (
    <div className="dashboard-container">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          Quizzy<span>.</span>
        </Link>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="sidebar-link active">
            <span>▦</span> Dashboard
          </Link>

          <Link to="/subjects" className="sidebar-link">
            <span>📚</span> My Subjects
          </Link>

          <Link to="/quizzes" className="sidebar-link">
            <span>✎</span> Quizzes
          </Link>

          <Link to="/flashcards" className="sidebar-link">
            <span>▤</span> Flashcards
          </Link>

          <Link to="/progress" className="sidebar-link">
            <span>▥</span> My Progress
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">?</div>
            <h4>Need Help?</h4>
            <p>We're here to help you learn better.</p>
            <Link to="/contact">Contact Us</Link>
          </div>

          <button
            type="button"
            className="sidebar-link logout-link"
            onClick={handleLogout}
          >
            <span>↪</span> Log Out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-date">STUDENT WORKSPACE</p>
            <h2>Dashboard</h2>
          </div>

          <div className="dashboard-user">
            <div className="user-avatar">{avatar}</div>
            <div>
              <h4>{firstName}</h4>
              <p>Welcome back!</p>
            </div>
          </div>
        </header>

        <section className="welcome-section">
          <div className="welcome-text">
            <p className="welcome-small">LET'S KEEP LEARNING</p>

            <h1>Welcome back, {firstName}! 👋</h1>

            <p>
              Keep up the great work. Every small step brings you closer to
              your learning goals.
            </p>

            <Link to="/subjects" className="welcome-btn">
              Continue Learning <span>→</span>
            </Link>
          </div>

          <div className="welcome-illustration">
            <div className="welcome-circle">📚</div>
            <span className="floating-star star-one">✦</span>
            <span className="floating-star star-two">✧</span>
          </div>
        </section>

        {loading ? (
          <div className="activity-card">
            <p>Loading your dashboard...</p>
          </div>
        ) : error ? (
          <div className="activity-card">
            <p>Unable to load dashboard: {error}</p>
          </div>
        ) : (
          <>
            <section className="dashboard-stats">
              <div className="stat-card">
                <div className="stat-icon purple-icon">📝</div>
                <div>
                  <p>Total Quizzes</p>
                  <h2>{totalQuizzes}</h2>
                  <span>{progress.completed} completed</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green-icon">🎯</div>
                <div>
                  <p>Average Score</p>
                  <h2>{progress.average}%</h2>
                  <span>Best score: {progress.best}%</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange-icon">⏱</div>
                <div>
                  <p>Quiz Attempts</p>
                  <h2>{progress.attempts}</h2>
                  <span>Total attempts</span>
                </div>
              </div>
            </section>

            <section className="dashboard-section">
              <div className="section-heading">
                <div>
                  <p className="section-subtitle">YOUR LEARNING SPACE</p>
                  <h2>Continue Learning</h2>
                </div>

                <Link to="/subjects" className="view-all">
                  View All →
                </Link>
              </div>

              {subjects.length > 0 ? (
                <div className="subjects-grid">
                  {subjects.slice(0, 3).map((subject) => (
                    <div className="learning-card" key={subject.id}>
                      <div className="subject-card-top">
                        <div
                          className={`subject-icon ${subject.color || "purple"}`}
                        >
                          {subject.icon || "📚"}
                        </div>

                        <span className="subject-percentage">
                          {subject.progress || 0}%
                        </span>
                      </div>

                      <h3>{subject.name}</h3>
                      <p>{subject.description || subject.category}</p>

                      <div className="progress-track">
                        <div
                          className={`progress-fill ${subject.color || "purple"}`}
                          style={{
                            width: `${subject.progress || 0}%`,
                          }}
                        ></div>
                      </div>

                      <Link
                        to={`/subjects/${subject.id}`}
                        className="subject-link"
                      >
                        Open Subject →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="activity-card">
                  <p>No subjects available yet.</p>
                </div>
              )}
            </section>

            <section className="dashboard-section activity-section">
              <div className="section-heading">
                <div>
                  <p className="section-subtitle">YOUR LATEST UPDATES</p>
                  <h2>Recent Activity</h2>
                </div>
              </div>

              <div className="activity-card">
                {activities.length > 0 ? (
                  activities.map((activity) => (
                    <div className="activity-item" key={activity.id}>
                      <div className="activity-icon green">✓</div>

                      <div className="activity-info">
                        <h4>Completed {activity.title}</h4>
                        <p>
                          {activity.subject} · Score: {activity.percentage}%
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="activity-item">
                    <div className="activity-icon purple">📚</div>
                    <div className="activity-info">
                      <h4>No recent activity</h4>
                      <p>Complete your first quiz to see your activity here.</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        <footer className="dashboard-footer">
          <p>©️ 2026 Quizzy. Study Smarter, Not Harder.</p>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;