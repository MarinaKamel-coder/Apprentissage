import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, PlayCircle, User as UserIcon, GraduationCap } from "lucide-react";
import { LeconView } from "../../components/LeconView";
import StudentQuiz from "../../components/StudentQuiz";
import type { Lecon } from "../../types/lecon";
import "../../style/student/detailsPage/cours.css"

import { getAuthHeaders } from "../../services/api";


interface CoursDetail {
  id: string;
  title: string;
  description: string | null;
  categorie: { name: string } | null;
  lecons: Lecon[];
  teacher?: {
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
}

export function CoursDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [cours, setCours] = useState<CoursDetail | null>(null);
  const [selectedLecon, setSelectedLecon] = useState<Lecon | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showQuizModal, setShowQuizModal] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchCours = async () => {
      setLoading(true);
      try {
        const resIns = await fetch("/api/inscriptions", { headers: getAuthHeaders() });
        if (!resIns.ok) throw new Error("Erreur de vérification des droits");
        const inscriptions = await resIns.json();

        const estInscrit = inscriptions.some((insc: any) => insc.coursId === id);
        if (!estInscrit) throw new Error("Vous n'êtes pas inscrit à ce cours");

        const resCours = await fetch(`/api/cours/${id}`, { headers: getAuthHeaders() });
        if (!resCours.ok) throw new Error("Cours introuvable");

        const data = await resCours.json();
        const leconsAffichees = data.lecons?.filter((l: any) => l.published !== false) || [];
        
        setCours({
          ...data,
          lecons: leconsAffichees
        });

        if (leconsAffichees.length > 0) {
          setSelectedLecon(leconsAffichees[0]);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMessage(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCours();
  }, [id]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Chargement de votre leçon...</p>
      </div>
    );
  }

  if (errorMessage || !cours) {
    return (
      <div className="error-container">
        <p className="error-text">{errorMessage || "Cours introuvable"}</p>
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="cours-detail-container">
      {/* Header */}
      <header className="cours-header">
        <button
          type="button"
          title="navigate to dashboard"
          onClick={() => navigate("/dashboard")}
          className="btn-dashboard"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="cours-header-info">
          <h1>{cours.title}</h1>
          <div className="cours-meta">
            <div className="teacher-info">
              <UserIcon size={14} />
              <span>
                Instructeur : <strong>{cours.teacher ? `${cours.teacher.firstName} ${cours.teacher.lastName}` : "Expert Référent"}</strong>
              </span>
            </div>
            {cours.categorie && <span className="cours-category">{cours.categorie.name}</span>}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="cours-main">
        {/* Sidebar */}
        <aside className="cours-sidebar">
          <div className="sidebar-header">
            <h2>
              <BookOpen size={18} color="#059669" />
              Contenu du cours
            </h2>
            <p>{cours.lecons.length} leçons publiées</p>
          </div>
          <div className="sidebar-lecons">
            {cours.lecons.length === 0 ? (
              <p className="no-lecons">Aucune leçon disponible</p>
            ) : (
              <ul>
                {cours.lecons.map((lecon, index) => (
                  <li key={lecon.id}>
                    <button
                      onClick={() => setSelectedLecon(lecon)}
                      className={`lecon-button ${selectedLecon?.id === lecon.id ? "active" : ""}`}
                    >
                      <span className="lecon-number">{(index + 1).toString().padStart(2, '0')}</span>
                      <div className="lecon-info">
                        <div className="lecon-title">{lecon.title}</div>
                        {lecon.videoUrl && (
                          <div className="lecon-video">
                            <PlayCircle size={12} fill="#d1fae5" />
                            <span>Vidéo incluse</span>
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Lesson Content */}
        <main className="cours-content">
          {selectedLecon ? (
            <div className="selected-lecon">
              <div className="selected-lecon-header">
                <div className="selected-lecon-label">
                  <GraduationCap size={16} />
                  Leçon en cours
                </div>
                <h2>{selectedLecon.title}</h2>
                {selectedLecon.description && <p>{selectedLecon.description}</p>}
                {selectedLecon.quizId && (
                  <div className="quiz-button-container">
                    <button onClick={() => setShowQuizModal(true)} className="btn-quiz">
                      Ouvrir le quiz
                    </button>
                  </div>
                )}
                <div className="teacher-footer">
                  <UserIcon size={14} />
                  <span>
                    Cours préparé par <strong>{cours.teacher ? `${cours.teacher.firstName} ${cours.teacher.lastName}` : "Expert Référent"}</strong>
                  </span>
                </div>
              </div>
              <div className="lecon-content-wrapper">
                <LeconView lecon={selectedLecon} />
              </div>
            </div>
          ) : (
            <div className="no-lecon-selected">
              <BookOpen size={64} />
              <p>Sélectionnez une leçon dans la liste à gauche</p>
            </div>
          )}
        </main>
      </div>

      {/* Floating Error */}
      {errorMessage && <div className="floating-error">{errorMessage}</div>}

      {/* Quiz Modal */}
      {showQuizModal && selectedLecon && selectedLecon.quizId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-close">
              <button onClick={() => setShowQuizModal(false)}>✕</button>
            </div>
            <StudentQuiz quizId={selectedLecon.quizId} onClose={() => setShowQuizModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
