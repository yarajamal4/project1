import Sidebar from "../components/Sidebar";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Progress.css";
import Sidebar from "../components/Sidebar";

function Progress() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    fetch(
      "https://project1-production-0f66f625.up.railway.app/api/results/progress",
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then(async (response) => {
        const body = await response.json();
        if (response.status === 401) return navigate("/login");
        if (!response.ok) throw new Error(body.message);
        setData(body);
      })
      .catch((err) => setError(err.message || "Failed to load progress."));
  }, [navigate]);

  if (error || !data) {
    return (
      <div className="progress-page">
        <Sidebar />
        <main className="progress-main">
          <p>{error || "Loading..."}</p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </main>
      </div>
    );
  }

  const { subjects, history } = data;
  const total = subjects.reduce((sum, s) => sum + Number(s.quizzes), 0);
  const overall = total ? Math.round((data.completed / total) * 100) : 0;
  const studied = subjects.filter((s) => Number(s.completed) > 0).length;

  return (
    <div className="progress-page">
      <Sidebar />

      <main className="progress-main">
        <header className="progress-header">
          <div>
            <h1>My Progress</h1>
            <p>Track your learning journey and achievements.</p>
          </div>

          <Link to="/quizzes" className="progress-quiz-btn">
            Take a Quiz
          </Link>
        </header>

        <section className="progress-stats">
          <div className="progress-stat-card">
            <div className="stat-icon">📝</div>
            <h2>{data.completed}</h2>
            <p>Quizzes Completed</p>
          </div>

          <div className="progress-stat-card">
            <div className="stat-icon">🎯</div>
            <h2>{data.average}%</h2>
            <p>Average Score</p>
          </div>

          <div className="progress-stat-card">
            <div className="stat-icon">🏆</div>
            <h2>{data.best}%</h2>
            <p>Best Score</p>
          </div>

          <div className="progress-stat-card">
            <div className="stat-icon">📚</div>
            <h2>{studied}</h2>
            <p>Subjects Studied</p>
          </div>
        </section>

        <section className="overall-progress">
          <div className="section-heading">
            <div>
              <h2>Overall Progress</h2>
              <p>Your learning progress across all subjects.</p>
            </div>

            <span className="overall-percentage">{overall}%</span>
          </div>

          <div className="overall-progress-track">
            <div
              className="overall-progress-fill"
              style={{ width: `${overall}%` }}
            ></div>
          </div>

          <p className="overall-note">
            Keep going! You're making great progress.
          </p>
        </section>

        <section className="subject-progress">
          <div className="section-heading">
            <div>
              <h2>Progress by Subject</h2>
              <p>See how much you have completed in each subject.</p>
            </div>
          </div>

          <div className="subject-progress-list">
            {subjects.map((subject) => (
              <div className="subject-progress-item" key={subject.id}>
                <div className="subject-progress-info">
                  <h3>{subject.name}</h3>

                  <span>{subject.progress}%</span>
                </div>

                <div className="subject-progress-track">
                  <div
                    className="subject-progress-fill"
                    style={{ width: `${subject.progress}%` }}
                  ></div>
                </div>

                <p>
                  {subject.completed} of {subject.quizzes} quizzes completed
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="recent-progress">
          <div className="section-heading">
            <div>
              <h2>Recent Quiz Results</h2>
              <p>Your latest quiz performance.</p>
            </div>

            <Link to="/quizzes">View Quizzes</Link>
          </div>

          <div className="progress-table-wrapper">
            <table className="progress-table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Subject</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {history.length === 0 && (
                  <tr>
                    <td colSpan="4">No quiz results yet.</td>
                  </tr>
                )}
                {history.slice(0, 10).map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.subject}</td>
                    <td>
                      <span className="score-badge">{item.percentage}%</span>
                    </td>
                    <td>{new Date(item.attempt_date).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Progress; 