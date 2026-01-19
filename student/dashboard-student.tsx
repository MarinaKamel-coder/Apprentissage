import React, { useState } from "react";
import { LogOut } from "lucide-react";
import type { User } from "../../types/user";

interface Props {
  user: User;
  onLogout: () => void;
}

type Course = {
  id: number;
  icon: string;
  title: string;
  description: string;
  action: string;
};

const courses: Course[] = [
  { id: 1, icon: "📚", title: "Mon cours", description: "cours 1", action: "Consulter" },
  { id: 2, icon: "💻", title: "Mon cours", description: "cours 2.", action: "Commencer" },
  { id: 3, icon: "🎓", title: "Mon cours", description: "cours 3", action: "Consulter" },
  { id: 4, icon: "🚀", title: "Mon cours", description: "cours 4", action: "Suivre" },
  { id: 5, icon: "🎯", title: "Mon cours", description: "cours 5", action: "Suivre" }
];

export function DashboardStudent({ user, onLogout }: Props) {
  const [search, setSearch] = useState("");
  const [activePage, setActivePage] = useState(1);

  const handleSearch = () => {
    alert(`Recherche : ${search}`);
  };

  return (
    <>
      {/* Entête / Déconnexion */}
      <header className="header-dashboard">
        <h1>Bienvenue, {user.name} 👋</h1>
        <button onClick={onLogout} className="logout-btn">
          <LogOut size={20} /> Déconnexion
        </button>
      </header>

      {/* Barre de recherche + contrôles */}
      <div className="controls">
        <button className="btn-primary">Nouveau cours +</button>
        <button className="btn-primary">Créer une formation +</button>

        <div className="search-container">
          <input
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍 Ma formation"
          />
          <button className="btn-search" onClick={handleSearch}>
            Search
          </button>
        </div>
      </div>

      {/* Grille des cours */}
      <div className="container">
        <div className="course-grid">
          {courses.map(course => (
            <div
              key={course.id}
              className="course-card"
              onClick={() => console.log("Cours sélectionné :", course.title)}
            >
              <div className="course-image">{course.icon}</div>
              <div className="course-content">
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <div className="course-footer">
                  <button className="btn-course">{course.action}</button>
                  <span className="copy-link">copier lien</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="pagination">
          {[1, 2, 3, 4, 5].map(p => (
            <div
              key={p}
              className={`page-dot ${activePage === p ? "active" : ""}`}
              onClick={() => setActivePage(p)}
            />
          ))}
        </div>
      </div>

      {/* Styles (reste les mêmes, tu peux les extraire en CSS) */}
      {/* ... (garde tout ton <style> du second code) */}
    </>
  );
}
