import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import "../pages/Quizzes.css";
import "./Sidebar.css";

const links = [
  ["/dashboard", "▦", "Dashboard"],
  ["/subjects", "📚", "My Subjects"],
  ["/quizzes", "✎", "Quizzes"],
  ["/flashcards", "▤", "Flashcards"],
  ["/progress", "▥", "My Progress"],
];

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="quizzes-sidebar">
      <Link to="/" className="quizzes-logo">
        Quizzy<span>.</span>
      </Link>

      <p className="quizzes-menu-label">MENU</p>

      <nav className="quizzes-nav">
        {links.map(([to, icon, label]) => (
          <NavLink key={to} to={to} className="quizzes-nav-link">
            <span>{icon}</span> {label}
          </NavLink>
        ))}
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
  );
}

export default Sidebar;
