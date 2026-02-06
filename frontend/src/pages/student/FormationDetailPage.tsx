import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, GraduationCap } from "lucide-react";
import type { Cours } from "../../types/cours";
import type { Categorie } from "../../types/categorie";
import "../../style/CoursesPage.css";
import { getAuthHeaders } from "../../services/api";

// Interface mise à jour pour inclure l'enseignant (user)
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

        // 2. Charger les détails de la formation
        return fetch(`/api/formations/${id}`, {
          headers: getAuthHeaders()
        });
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
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", fontFamily: "inherit" }}>
        <div className="spinner"></div>
        <p style={{ marginLeft: "1rem" }}>Chargement de la formation...</p>
      </div>
    );
  }

  if (errorMessage || !formation) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", gap: "1rem" }}>
        <p style={{ color: "#ef4444", fontWeight: "500" }}>{errorMessage || "Une erreur est survenue"}</p>
        <button 
          onClick={() => navigate("/dashboard")} 
          style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.6rem 1.2rem", border: "none", borderRadius: "8px", backgroundColor: "#059669", color: "white", cursor: "pointer", fontWeight: "500" }}
        >
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <header style={{
        backgroundColor: "white",
        borderBottom: "1px solid #e5e7eb",
        padding: "1rem 2rem",
        display: "flex",
        alignItems: "center",
        gap: "1.5rem",
        position: "sticky",
        top: 0,
        zIndex: 10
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
            fontWeight: "600",
            padding: "0.5rem",
            borderRadius: "6px",
            transition: "background-color 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f0fdf4"}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
        >
          <ArrowLeft size={20} /> Retour
        </button>

        <div style={{ borderLeft: "1px solid #e5e7eb", paddingLeft: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <GraduationCap size={28} color="#059669" />
            <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: "700", color: "#111827" }}>{formation.title}</h1>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "0.4rem", flexWrap: "wrap" }}>
            {/* AFFICHAGE TEACHER DANS LE HEADER */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.9rem", color: "#4b5563" }}>
              <UserIcon size={16} color="#6b7280" />
              <span>Instructeur :</span>
              <span style={{ fontWeight: "600", color: "#111827" }}>
                {formation.teacher ? `${formation.teacher.firstName} ${formation.teacher.lastName}` : "Instructeur non spécifié"}
              </span>
            </div>

            {formation.inheritedCategories.length > 0 && (
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {formation.inheritedCategories.map((cat) => (
                  <span key={cat.id} style={{ fontSize: "0.75rem", backgroundColor: "#ecfdf5", color: "#059669", padding: "0.2rem 0.6rem", borderRadius: "20px", fontWeight: "600", border: "1px solid #d1fae5" }}>
                    {cat.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Contenu principal */}
      <main style={{ padding: "2.5rem 2rem", maxWidth: "1100px", margin: "0 auto" }}>
        
        {/* Section Description */}
        {formation.description && (
          <section style={{ backgroundColor: "white", padding: "1.8rem", borderRadius: "12px", marginBottom: "2.5rem", border: "1px solid #e5e7eb", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: "700", marginBottom: "0.75rem", color: "#111827", textTransform: "uppercase", letterSpacing: "0.025em" }}>
              À propos de cette formation
            </h2>
            <p style={{ color: "#4b5563", lineHeight: "1.7", margin: 0, fontSize: "1rem" }}>{formation.description}</p>
          </section>
        )}

        {/* Liste des cours */}
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <h2 style={{ fontSize: "1.3rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.6rem", color: "#111827" }}>
              <BookOpen size={24} color="#059669" />
              Programme de la formation
              <span style={{ fontSize: "0.9rem", color: "#6b7280", fontWeight: "400", marginLeft: "0.5rem" }}>
                ({formation.cours.length} modules)
              </span>
            </h2>
          </div>

          {formation.cours.length === 0 ? (
            <div style={{ backgroundColor: "white", padding: "3rem", borderRadius: "12px", textAlign: "center", color: "#9ca3af", border: "1px solid #e5e7eb" }}>
              <BookOpen size={48} style={{ marginBottom: "1rem", opacity: 0.3 }} />
              <p style={{ fontSize: "1.1rem" }}>Aucun cours n'a encore été ajouté à cette formation.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1.25rem" }}>
              {formation.cours.map((cours, index) => (
                <div
                  key={cours.id}
                  onClick={() => navigate(`/dashboard/cours/${cours.id}`)}
                  style={{
                    backgroundColor: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    cursor: "pointer",
                    transition: "all 0.25s ease",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 10px 20px rgba(0,0,0,0.08)";
                    e.currentTarget.style.borderColor = "#059669";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                    e.currentTarget.style.borderColor = "#e5e7eb";
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                      <span style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        backgroundColor: "#f0fdf4",
                        color: "#059669",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.85rem",
                        fontWeight: "700",
                        border: "1px solid #d1fae5"
                      }}>
                        {index + 1}
                      </span>
                      <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: "700", color: "#1f2937" }}>
                        {cours.title}
                      </h3>
                    </div>

                    {/* AFFICHAGE TEACHER DANS LE COURS */}
                    <div style={{ marginBottom: "0.75rem", fontSize: "0.8rem", color: "#6b7280", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <span>Par :</span>
                      <span style={{ fontWeight: "600", color: "#059669" }}>
                         {formation.teacher?.firstName} {formation.teacher?.lastName}
                      </span>
                    </div>

                    {cours.description && (
                      <p style={{ margin: 0, fontSize: "0.9rem", color: "#6b7280", lineHeight: "1.5" }}>
                        {cours.description.length > 120 ? cours.description.slice(0, 120) + "..." : cours.description}
                      </p>
                    )}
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
        </section>
      </main>
    </div>
  );
}