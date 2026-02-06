import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, PlayCircle, CheckCircle, ClipboardList, User as UserIcon, GraduationCap} from "lucide-react";
import { LeconView } from "../../components/LeconView";
import type { Lecon } from "../../types/lecon";
import "../../style/CoursesPage.css";
import { getAuthHeaders } from "../../services/api";

interface CoursDetail {
  id: string;
  title: string;
  description: string | null;
  categorie: { name: string } | null;
  lecons: Lecon[];
  // Ajout de l'enseignant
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
  const [error, setError] = useState<string | null>(null);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);


useEffect(() => {
  if (!id) return;
  let mounted = true;

  const fetchCours = async () => {
    try {
      // 1. Verify inscription
      const resIns = await fetch("/api/inscriptions", { headers: getAuthHeaders() });
      if (!resIns.ok) throw new Error("Erreur de vérification");
      const inscriptions = await resIns.json();

      const estInscrit = inscriptions.some((insc: any) => insc.coursId === id);
      if (!estInscrit) throw new Error("Vous n'êtes pas inscrit à ce cours");

      // 2. Fetch course details
      const resCours = await fetch(`/api/cours/${id}`, { headers: getAuthHeaders() });
      if (!resCours.ok) throw new Error("Cours introuvable");

      const data = await resCours.json();
      if (!mounted) return;
      const leconsAffichees = data.lecons?.filter((l: any) => l.published !== false) || [];
      setCours({
        ...data,
        lecons: leconsAffichees
      });
      if (leconsAffichees.length > 0 && !selectedLecon) {
        setSelectedLecon(leconsAffichees[0]);
      }
    } catch (err: any) {
      if (mounted) {
        console.error(err);
        setErrorMessage(err.message);
      }
    } finally {
      if (mounted) setLoading(false);
    }
  };

  setLoading(true);
  fetchCours();

  // Auto-refresh toutes les 30 secondes
  const interval = setInterval(fetchCours, 30000);

  return () => {
    mounted = false;
    clearInterval(interval);
  };
}, [id]);

        // 2. Charger les détails du cours avec le teacher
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
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <div className="spinner"></div>
        <p style={{ marginLeft: "1rem" }}>Chargement de votre leçon...</p>
      </div>
    );
  }

  if (errorMessage || !cours) {
    return (
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: "100vh", gap: "1rem" }}>
        <p style={{ color: "#ef4444", fontWeight: "600" }}>{errorMessage || "Cours introuvable"}</p>
        <button onClick={() => navigate("/dashboard")} className="btn-back" style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.7rem 1.5rem", backgroundColor: "#059669", color: "white", borderRadius: "8px", border: "none", cursor: "pointer" }}>
          <ArrowLeft size={16} /> Retour au dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="cours-detail-container" style={{ minHeight: "100vh", backgroundColor: "#f9fafb", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <header style={{
        backgroundColor: "white",
        borderBottom: "1px solid #e5e7eb",
        padding: "0.75rem 2rem",
        display: "flex",
        alignItems: "center",
        gap: "1.5rem",
        zIndex: 10
      }}>
        <button
          type="button"
          title="navigate to dashboard"
          onClick={() => navigate("/dashboard")}
          style={{
            background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem", color: "#059669", fontWeight: "600"
          }}
        >
          <ArrowLeft size={20} />
        </button>
        
        <div style={{ borderLeft: "1px solid #e5e7eb", paddingLeft: "1rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#111827" }}>{cours.title}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {/* AFFICHAGE TEACHER DANS LE HEADER */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.8rem", color: "#6b7280" }}>
              <UserIcon size={14} />
              <span>Instructeur : <strong style={{ color: "#374151" }}>
                {cours.teacher ? `${cours.teacher.firstName} ${cours.teacher.lastName}` : "Expert Référent"}
              </strong></span>
            </div>
            {cours.categorie && (
              <span style={{ fontSize: "0.75rem", backgroundColor: "#f3f4f6", padding: "2px 8px", borderRadius: "4px", color: "#4b5563" }}>
                {cours.categorie.name}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Contenu principal - Layout Sidebar + Content */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar - Liste des leçons */}
        <aside style={{
          width: "350px",
          backgroundColor: "white",
          borderRight: "1px solid #e5e7eb",
          display: "flex",
          flexDirection: "column"
        }}>
          <div style={{ padding: "1.5rem", borderBottom: "1px solid #f3f4f6" }}>
            <h2 style={{ fontSize: "0.95rem", fontWeight: "700", color: "#111827", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <BookOpen size={18} color="#059669" />
              Contenu du cours
            </h2>
            <p style={{ fontSize: "0.8rem", color: "#6b7280", marginTop: "0.25rem" }}>{cours.lecons.length} leçons publiées</p>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "1rem" }}>
            {cours.lecons.length === 0 ? (
              <p style={{ color: "#9ca3af", textAlign: "center", marginTop: "2rem" }}>Aucune leçon disponible</p>
            ) : (
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {cours.lecons.map((lecon, index) => (
                  <li key={lecon.id} style={{ marginBottom: "0.5rem" }}>
                    <button
                      onClick={() => setSelectedLecon(lecon)}
                      style={{
                        width: "100%",
                        padding: "1rem",
                        textAlign: "left",
                        border: "1px solid",
                        borderColor: selectedLecon?.id === lecon.id ? "#d1fae5" : "transparent",
                        borderRadius: "10px",
                        cursor: "pointer",
                        backgroundColor: selectedLecon?.id === lecon.id ? "#f0fdf4" : "transparent",
                        transition: "all 0.2s"
                      }}
                    >
                      <div style={{ display: "flex", gap: "0.75rem" }}>
                        <span style={{
                          fontSize: "0.75rem", fontWeight: "700", color: selectedLecon?.id === lecon.id ? "#059669" : "#9ca3af"
                        }}>
                          {(index + 1).toString().padStart(2, '0')}
                        </span>
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: "600", 
                            fontSize: "0.85rem", 
                            color: selectedLecon?.id === lecon.id ? "#059669" : "#374151",
                            lineHeight: "1.4"
                          }}>
                            {lecon.title}
                          </div>
                          {lecon.videoUrl && (
                            <div style={{ fontSize: "0.7rem", color: "#059669", display: "flex", alignItems: "center", gap: "0.2rem", marginTop: "0.25rem" }}>
                              <PlayCircle size={12} fill="#d1fae5" />
                              <span>Vidéo incluse</span>
                            </div>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                          {lecon.videoUrl && (
                            <span style={{ fontSize: "0.75rem", color: "#059669", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                              <PlayCircle size={12} /> Vidéo
                            </span>
                          )}
                          {lecon.quizId && (
                            <span style={{ fontSize: "0.75rem", color: "#059669", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                              <ClipboardList size={12} /> Quiz
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Zone de lecture de la leçon */}
        <main style={{ flex: 1, overflowY: "auto", backgroundColor: "white" }}>
          {selectedLecon ? (
            <div style={{ maxWidth: "900px", margin: "0 auto", padding: "3rem 2rem" }}>
              <div style={{ marginBottom: "2rem", borderBottom: "1px solid #f3f4f6", paddingBottom: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#059669", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.5rem", textTransform: "uppercase" }}>
                   <GraduationCap size={16} />
                   Leçon en cours
                </div>
                <h2 style={{ fontSize: "2rem", fontWeight: "800", color: "#111827", marginBottom: "1rem" }}>
                  {selectedLecon.title}
                </h2>
                {selectedLecon.description && (
                  <p style={{ color: "#4b5563", fontSize: "1.05rem", lineHeight: "1.6" }}>{selectedLecon.description}</p>
                )}
                
                {/* Rappel de l'enseignant sous la vidéo/contenu */}
                <div style={{ marginTop: "1rem", display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", backgroundColor: "#f9fafb", borderRadius: "8px", width: "fit-content" }}>
                   <UserIcon size={14} color="#6b7280" />
                   <span style={{ fontSize: "0.85rem", color: "#6b7280" }}>
                      Cours préparé par 
                      <span style={{ color: "#111827", fontWeight: "600" }}>
                        {cours.teacher ? `${cours.teacher.firstName} ${cours.teacher.lastName}` : "Expert Référent"}
                      </span>
                   </span>
                </div>
              </div>

              <div className="lecon-content-wrapper shadow-sm" style={{ borderRadius: "12px", overflow: "hidden" }}>
                <LeconView lecon={selectedLecon} />
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "#9ca3af" }}>
              <BookOpen size={64} style={{ opacity: 0.2 }} />
              <p style={{ marginTop: "1rem", fontSize: "1.1rem" }}>Sélectionnez une leçon dans la liste à gauche</p>
            </div>
          )}
        </main>
      </div>

      {/* Affichage d'erreur flottant */}
      {errorMessage && (
        <div style={{ position: "fixed", bottom: "20px", right: "20px", backgroundColor: "#fee2e2", color: "#b91c1c", padding: "1rem", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 100, border: "1px solid #fecaca" }}>
          {errorMessage}
        </div>
      )}
    </div>
  );
}