import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, PlayCircle, CheckCircle } from "lucide-react";
import { LeconView } from "../../components/LeconView";
import type { Lecon } from "../../types/lecon";
import "../../style/CoursesPage.css";

interface CoursDetail {
  id: string;
  title: string;
  description: string | null;
  categorie: { name: string } | null;
  lecons: Lecon[];
}

// Récupérer le token depuis localStorage (stocké dans l'objet user)
const getToken = () => {
  const userString = localStorage.getItem("user");
  if (!userString) return null;
  try {
    const data = JSON.parse(userString);
    return data.token || null;
  } catch {
    return null;
  }
};

export function CoursDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [cours, setCours] = useState<CoursDetail | null>(null);
  const [selectedLecon, setSelectedLecon] = useState<Lecon | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    const token = getToken();

    // Vérifier si l'étudiant est inscrit à ce cours
    fetch("/api/inscriptions", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erreur de vérification");
        return res.json();
      })
      .then((inscriptions) => {
        const estInscrit = inscriptions.some(
          (insc: any) => insc.coursId === id
        );
        if (!estInscrit) {
          throw new Error("Vous n'êtes pas inscrit à ce cours");
        }
        // Si inscrit, charger les détails du cours
        return fetch(`/api/cours/${id}`);
      })
      .then((res) => {
        if (!res.ok) throw new Error("Cours introuvable");
        return res.json();
      })
      .then((data) => {
        setCours(data);
        if (data.lecons?.length > 0) {
          setSelectedLecon(data.lecons[0]);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="cours-detail-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <p>Chargement du cours...</p>
      </div>
    );
  }

  if (error || !cours) {
    return (
      <div className="cours-detail-container" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", gap: "1rem" }}>
        <p style={{ color: "#ef4444" }}>Erreur: {error || "Cours introuvable"}</p>
        <button onClick={() => navigate("/dashboard")} className="btn-back">
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="cours-detail-container" style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      {/* Header */}
      <header style={{
        backgroundColor: "white",
        borderBottom: "1px solid #e5e7eb",
        padding: "1rem 2rem",
        display: "flex",
        alignItems: "center",
        gap: "1rem"
      }}>
        <button
          onClick={() => navigate("/dashboard")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            color: "#059669",
            fontWeight: "500"
          }}
        >
          <ArrowLeft size={20} /> Retour
        </button>
        <div style={{ borderLeft: "1px solid #e5e7eb", paddingLeft: "1rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: "600" }}>{cours.title}</h1>
          {cours.categorie && (
            <span style={{ fontSize: "0.85rem", color: "#6b7280" }}>{cours.categorie.name}</span>
          )}
        </div>
      </header>

      {/* Contenu principal */}
      <div style={{ display: "flex", height: "calc(100vh - 70px)" }}>
        {/* Sidebar - Liste des leçons */}
        <aside style={{
          width: "300px",
          backgroundColor: "white",
          borderRight: "1px solid #e5e7eb",
          overflowY: "auto",
          padding: "1rem"
        }}>
          <h2 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "1rem", color: "#374151" }}>
            <BookOpen size={18} style={{ display: "inline", marginRight: "0.5rem" }} />
            Leçons ({cours.lecons.length})
          </h2>

          {cours.lecons.length === 0 ? (
            <p style={{ color: "#9ca3af", fontSize: "0.9rem" }}>Aucune leçon disponible</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {cours.lecons.map((lecon, index) => (
                <li key={lecon.id}>
                  <button
                    onClick={() => setSelectedLecon(lecon)}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      textAlign: "left",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      marginBottom: "0.5rem",
                      backgroundColor: selectedLecon?.id === lecon.id ? "#ecfdf5" : "transparent",
                      borderLeft: selectedLecon?.id === lecon.id ? "3px solid #059669" : "3px solid transparent",
                      transition: "all 0.2s"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "50%",
                        backgroundColor: selectedLecon?.id === lecon.id ? "#059669" : "#e5e7eb",
                        color: selectedLecon?.id === lecon.id ? "white" : "#6b7280",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.75rem",
                        fontWeight: "600"
                      }}>
                        {index + 1}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "500", fontSize: "0.9rem", color: "#111827" }}>
                          {lecon.title}
                        </div>
                        {lecon.videoUrl && (
                          <span style={{ fontSize: "0.75rem", color: "#059669", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                            <PlayCircle size={12} /> Vidéo
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        {/* Contenu de la leçon */}
        <main style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
          {selectedLecon ? (
            <div>
              <h2 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "1rem" }}>
                {selectedLecon.title}
              </h2>
              {selectedLecon.description && (
                <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>{selectedLecon.description}</p>
              )}
              <LeconView lecon={selectedLecon} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#9ca3af" }}>
              <BookOpen size={48} />
              <p style={{ marginTop: "1rem" }}>Sélectionnez une leçon pour commencer</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
