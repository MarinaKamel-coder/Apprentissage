import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, GraduationCap } from "lucide-react";
import type { Cours } from "../../types/cours";
import type { Categorie } from "../../types/categorie";
import "../../style/CoursesPage.css";
 import { getAuthHeaders } from "../../services/api";

interface FormationDetail {
  id: string;
  title: string;
  description: string | null;
  inheritedCategories: Categorie[];
  cours: Cours[];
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

export function FormationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [formation, setFormation] = useState<FormationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);


 
useEffect(() => {
  if (!id) return;
  let mounted = true;

  const fetchFormation = () => {
    // Vérifier l'inscription
    fetch("/api/inscriptions", {
      headers: getAuthHeaders()
    })
      .then((res) => {
        if (!res.ok) throw new Error("Erreur de vérification");
        return res.json();
      })
      .then((inscriptions) => {
        const estInscrit = inscriptions.some(
          (insc: any) => insc.formationId === id
        );
        if (!estInscrit) throw new Error("Vous n'êtes pas inscrit à cette formation");

        // Charger les détails
        return fetch(`/api/formations/${id}`, {
          headers: getAuthHeaders()
        });
      })
      .then((res) => {
        if (!res.ok) throw new Error("Formation introuvable");
        return res.json();
      })
      .then((data) => {
        if (mounted) setFormation(data);
      })
      .catch((err) => {
        if (mounted) setErrorMessage(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
  };

  setLoading(true);
  fetchFormation();

  // Auto-refresh toutes les 30 secondes
  const interval = setInterval(fetchFormation, 30000);

  return () => {
    mounted = false;
    clearInterval(interval);
  };
}, [id]);


  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <p>Chargement de la formation...</p>
      </div>
    );
  }

  if (error || !formation) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", gap: "1rem" }}>
        <p style={{ color: "#ef4444" }}>Erreur: {error || "Formation introuvable"}</p>
        <button onClick={() => navigate("/dashboard")} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", border: "none", borderRadius: "8px", backgroundColor: "#059669", color: "white", cursor: "pointer" }}>
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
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
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <GraduationCap size={24} color="#059669" />
            <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: "600" }}>{formation.title}</h1>
          </div>
          {formation.inheritedCategories.length > 0 && (
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
              {formation.inheritedCategories.map((cat) => (
                <span key={cat.id} style={{ fontSize: "0.75rem", backgroundColor: "#ecfdf5", color: "#059669", padding: "0.125rem 0.5rem", borderRadius: "4px" }}>
                  {cat.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Contenu principal */}
      <main style={{ padding: "2rem", maxWidth: "1200px", margin: "0 auto" }}>
        {/* Description */}
        {formation.description && (
          <div style={{ backgroundColor: "white", padding: "1.5rem", borderRadius: "8px", marginBottom: "2rem", border: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.5rem", color: "#374151" }}>Description</h2>
            <p style={{ color: "#6b7280", lineHeight: "1.6", margin: 0 }}>{formation.description}</p>
          </div>
        )}

        {/* Liste des cours */}
        <div>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "600", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <BookOpen size={20} />
            Cours de la formation ({formation.cours.length})
          </h2>

          {formation.cours.length === 0 ? (
            <div style={{ backgroundColor: "white", padding: "2rem", borderRadius: "8px", textAlign: "center", color: "#9ca3af", border: "1px solid #e5e7eb" }}>
              <BookOpen size={48} style={{ marginBottom: "1rem", opacity: 0.5 }} />
              <p>Aucun cours dans cette formation</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
              {formation.cours.map((cours, index) => (
                <div
                  key={cours.id}
                  onClick={() => navigate(`/dashboard/cours/${cours.id}`)}
                  style={{
                    backgroundColor: "white",
                    padding: "1.25rem",
                    borderRadius: "8px",
                    border: "1px solid #e5e7eb",
                    cursor: "pointer",
                    transition: "transform 0.2s, box-shadow 0.2s"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "";
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                    <span style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      backgroundColor: "#059669",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.85rem",
                      fontWeight: "600",
                      flexShrink: 0
                    }}>
                      {index + 1}
                    </span>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600", marginBottom: "0.25rem" }}>
                        {cours.title}
                      </h3>
                      {cours.description && (
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "#6b7280", lineHeight: "1.4" }}>
                          {cours.description.length > 100 ? cours.description.slice(0, 100) + "..." : cours.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div style={{
                    marginTop: "0.75rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    fontSize: "0.85rem",
                    color: "#374151"
                  }}>
                    <span>📖 {cours.lecons?.length || 0} Lecons</span>
                    <span>📝 {(cours.lecons || []).filter((l: any) => l.quizId).length} Quiz</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
      </main>
    </div>
  );
}
