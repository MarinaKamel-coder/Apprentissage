import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, GraduationCap, Play, User as UserIcon } from "lucide-react";
import type { Cours } from "../../types/cours";
import type { Categorie } from "../../types/categorie";
import "../../style/student/detailsPage/formation.css";
import "../../style/student/detailsPage/darkmode.css";
import { getAuthHeaders } from "../../services/api";
import { Sun, Moon } from "lucide-react";
import { API_BASE_URL } from "../../config";

interface FormationDetail {
  id: string;
  title: string;
  description: string | null;
  inheritedCategories: Categorie[];
  cours: Cours[];
  teacher?: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
}

export function FormationDetailPage() {
  const [darkMode, setDarkMode] = useState(false);
    const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
      if (!darkMode) {
        document.documentElement.setAttribute("data-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
      }
    };



  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formation, setFormation] = useState<FormationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    fetch(`${API_BASE_URL}/api/inscriptions`, { headers: getAuthHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error("Erreur de vérification des inscriptions");
        return res.json();
      })
      .then((inscriptions) => {
        const estInscrit = inscriptions.some((insc: any) => insc.formationId === id);
        if (!estInscrit) throw new Error("Vous n'êtes pas inscrit à cette formation");
        return fetch(`${API_BASE_URL}/api/formations/${id}`, { headers: getAuthHeaders() });
      })
      .then((res) => {
        if (!res.ok) throw new Error("Formation introuvable");
        return res.json();
      })
      .then((data) => setFormation(data))
      .catch((err) => setErrorMessage(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement de la formation...</p>
      </div>
    );
  }

  if (errorMessage || !formation) {
    return (
      <div className="error-container">
        <p className="error-text">{errorMessage || "Une erreur est survenue"}</p>
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="formation-container">
      {/* Header */}
      <header className="formation-header">
        <button onClick={() => navigate("/dashboard")} className="btn-dashboard">
          <ArrowLeft size={20} /> Retour
        </button>
        <div className="formation-header-info">
          <div className="formation-title-wrapper">
            <GraduationCap size={28} color="#059669" />
            <h1>{formation.title}</h1>
          </div>
          <div className="formation-meta">
            <div className="teacher-info">
              <UserIcon size={16} />
              <span>Instructeur :</span>
              <strong>{formation.teacher ? `${formation.teacher.firstName} ${formation.teacher.lastName}` : "Instructeur non spécifié"}</strong>
            </div>
            <div className="formation-categories">
              {formation.inheritedCategories.map((cat) => (
                <span key={cat.id} className="category-badge">{cat.name}</span>
              ))}
            </div>
            {/* Right: Dark mode button */}
            <div className="header-actions-student">
              <button onClick={toggleDarkMode} className="btn-student theme-toggle-btn">
                {darkMode ? <Sun size={20} /> : <Moon size={20} color="#000000" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="formation-main">
        {/* Description Section */}
        {formation.description && (
          <section className="formation-description">
            <h2>À propos de cette formation</h2>
            <p>{formation.description}</p>
          </section>
        )}

        {/* Courses Section */}
        <section className="formation-cours-section">
          <div className="formation-cours-header">
            <h2>
              <BookOpen size={24} color="#059669" />
              Programme de la formation
              <span>({formation.cours.length} modules)</span>
            </h2>
          </div>

          {formation.cours.length === 0 ? (
            <div className="no-cours">
              <BookOpen size={48} />
              <p>Aucun cours n'a encore été ajouté à cette formation.</p>
            </div>
          ) : (
            <div className="cours-grid">
              {formation.cours.map((cours, index) => (
                <div
                  key={cours.id}
                  className="cours-card"
                  onClick={() => navigate(`/dashboard/cours/${cours.id}`)}
                >
                  <div>
                    <div className="cours-card-header">
                      <span className="cours-number">{index + 1}</span>
                      <h3>{cours.title}</h3>
                    </div>
                    <div className="cours-card-teacher">
                      <span>Par :</span>
                      <span>{formation.teacher?.firstName} {formation.teacher?.lastName}</span>
                    </div>
                    {cours.description && (
                      <p className="cours-description">{cours.description.length > 120 ? cours.description.slice(0, 120) + "..." : cours.description}</p>
                    )}
                  </div>
                  <div className="cours-start">
                    <Play size={16} />
                    <span>Commencer le module</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
