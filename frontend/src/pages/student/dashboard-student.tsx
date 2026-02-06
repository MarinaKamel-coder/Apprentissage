import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Moon, Sun, LogOut, GraduationCap, BookOpen, Search, X, ClipboardList } from "lucide-react";
import type { CourseUI as Course } from '../../types/cours-ui';
import type { Suggestion } from '../../types/suggestion';
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';
import type { User } from '../../types/user';
import type { Formation } from '../../types/formation';
import type { DashboardStudentProps as Props } from '../../types/dashboard';
import { Support } from '../Support';
import "../../style/DashboardStudent.css";
import { ProfileModal } from '../../components/ProfileModal';
import { StudentQuiz } from '../../components/StudentQuiz';

// Info quiz extraite des inscriptions
interface QuizInfo {
  quizId: string;
  leconTitle: string;
  coursTitle: string;
  coursId: string;
}

export function DashboardStudent({ user, onLogout }: Props) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("accueil");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : user;
  });

  const [courses, setCourses] = useState<any[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogueCours, setCatalogueCours] = useState<any[]>([]);
  const [catalogueFormations, setCatalogueFormations] = useState<any[]>([]);
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<{ type: 'cours' | 'formation'; item: any } | null>(null);
  const [inscriptionLoading, setInscriptionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const getToken = () => localStorage.getItem("token");

  const avatarSrc = currentUser?.avatarUrl
    ? `http://localhost:3000${currentUser.avatarUrl}`
    : "/assets/avatar-placeholder.png";

  //Cherche le prof dans toutes les structures possibles
  const getTeacherName = (item: any) => {

    const t = item?.teacher;
    
    if (t && t.firstName) {
      return `${t.firstName} ${t.lastName}`;
    }
    
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.setAttribute("data-theme", !darkMode ? "dark" : "light");
  };

  const [courses, setCourses] = useState<Course[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // États pour le catalogue (accueil)
  const [catalogueCours, setCatalogueCours] = useState<Cours[]>([]);
  const [catalogueFormations, setCatalogueFormations] = useState<Formation[]>([]);
  const [catalogueSearch, setCatalogueSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<{ type: 'cours' | 'formation'; item: Cours | Formation } | null>(null);
  const [inscriptionLoading, setInscriptionLoading] = useState(false);

  // États pour l'onglet Quiz
  const [quizList, setQuizList] = useState<QuizInfo[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);

  // Récupérer le token
  const getToken = () => {
    return localStorage.getItem("token"); //  token stored separately
  };
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);


  // Charger les cours et formations auxquels l'étudiant est inscrit
  useEffect(() => {
    let mounted = true;

    const fetchInscriptions = () => {
      const token = getToken();
      fetch("/api/inscriptions", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(async (res) => {
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            console.error("Erreur API inscriptions:", res.status, errData);
            throw new Error(errData.message || `Erreur ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          if (!mounted) return;
          // Extraire les cours inscrits
          const coursInscrits = data
            .filter((inscription: any) => inscription.cours)
            .map((inscription: any) => {
              const cours = inscription.cours;
              const hasVideo = cours.lecons?.some((lecon: any) => lecon.videoUrl);
              const quizCountCours = (cours.lecons || []).filter((l: any) => l.quizId).length;
              return {
                id: cours.id,
                title: cours.title,
                description: cours.description || "Aucune description",
                thumbnail: "/placeholder-course.jpg",
                progress: 0,
                type: hasVideo ? "video" as const : "image" as const,
                categorieName: cours.categorie?.name || "Sans catégorie",
                lessonCount: cours.lecons?.length || 0,
                quizCount: quizCountCours,
                hasVideo,
              };
            });
          setCourses(coursInscrits);

          // Extraire les formations inscrites
          const formationsInscrites = data
            .filter((inscription: any) => inscription.formation)
            .map((inscription: any) => inscription.formation);
          setFormations(formationsInscrites);

          // Extraire les quiz disponibles depuis les leçons des cours inscrits
          const quizzes: QuizInfo[] = [];
          data
            .filter((inscription: any) => inscription.cours)
            .forEach((inscription: any) => {
              const cours = inscription.cours;
              (cours.lecons || []).forEach((lecon: any) => {
                if (lecon.quizId) {
                  quizzes.push({
                    quizId: lecon.quizId,
                    leconTitle: lecon.title,
                    coursTitle: cours.title,
                    coursId: cours.id,
                  });
                }
              });
            });
          setQuizList(quizzes);

          setSuggestions([]);
        })
        .catch((err) => {
          if (mounted) setErrorMessage(err.message);
        })
        .finally(() => {
          if (mounted) setLoading(false);
        });
    };

    setLoading(true);
    fetchInscriptions();

    // Auto-refresh toutes les 30 secondes
    const interval = setInterval(fetchInscriptions, 30000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [refreshTrigger]);

    return () => { mounted = false; };
  }, []);

  // Récupération du catalogue (Accueil)
  useEffect(() => {
    if (activeTab !== "accueil") return;
    const token = getToken();
    fetch("/api/inscriptions/catalogue", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => {
        setCatalogueCours(data.cours || []);
        setCatalogueFormations(data.formations || []);
      })
      .catch(console.error);
  }, [activeTab]);

  const handleInscription = async (type: 'cours' | 'formation', id: string) => {
    setInscriptionLoading(true);
    try {
      const res = await fetch(`/api/inscriptions/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(type === 'cours' ? { coursId: id } : { formationId: id })
      });
      if (!res.ok) throw new Error("Erreur d'inscription");
      
      setErrorMessage("Inscription réussie !");
      setSelectedItem(null);
      // Rafraîchir les données immédiatement
      setRefreshTrigger(prev => prev + 1);
      setActiveTab("cours");
    } catch (err) {
      setErrorMessage("Erreur lors de l'inscription");
    } finally {
      setInscriptionLoading(false);
    }
  };

  const filteredCours = catalogueCours.filter(c => 
    c.title.toLowerCase().includes(catalogueSearch.toLowerCase())
  );
  const filteredFormations = catalogueFormations.filter(f => 
    f.title.toLowerCase().includes(catalogueSearch.toLowerCase())
  );

  if (showSupport) return <Support user={user} onBack={() => setShowSupport(false)} />;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1>apprentisSage</h1>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button onClick={toggleDarkMode} className="btn">{darkMode ? <Sun size={20} /> : <Moon size={20} />}</button>
            <div style={{ position: "relative" }}>
              <button className="btn" onClick={() => setShowProfileMenu(!showProfileMenu)} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <img src={avatarSrc} alt="Avatar" style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover" }} />
                {currentUser.firstName}
              </button>
              {showProfileMenu && (
                <div className="profile-dropdown" style={{ position: "absolute", top: "100%", right: 0, background: "white", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", borderRadius: "8px", zIndex: 1000, minWidth: "180px" }}>
                  <button onClick={() => { setShowProfileModal(true); setShowProfileMenu(false); }} style={{ width: "100%", padding: "10px", textAlign: "left", border: "none", background: "none" }}>👤 Mon profil</button>
                  <button onClick={onLogout} style={{ width: "100%", padding: "10px", textAlign: "left", border: "none", background: "none", color: "red" }}> <LogOut size={14}/> Déconnexion</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {showProfileModal && (
        <ProfileModal 
          user={currentUser} 
          onClose={() => setShowProfileModal(false)} 
          onUpdate={(updated) => { localStorage.setItem("user", JSON.stringify(updated)); setCurrentUser(updated); }} 
        />
      )}

      <nav className="dashboard-nav">
        {["Accueil", "Cours", "Formation", "Quiz", "Support"].map((tab) => (
          <button key={tab} className={activeTab === tab.toLowerCase() ? "active" : ""} onClick={() => tab === "Support" ? setShowSupport(true) : setActiveTab(tab.toLowerCase())}>
            {tab}
          </button>
        ))}
      </nav>

      <main className="dashboard-main">
        {activeTab === "accueil" && (
          <div style={{ width: "100%" }}>
            <div className="search-bar-container" style={{ position: "relative", marginBottom: "20px" }}>
              <Search style={{ position: "absolute", left: "10px", top: "10px" }} size={18} color="#9ca3af" />
              <input type="text" placeholder="Rechercher dans le catalogue..." value={catalogueSearch} onChange={(e) => setCatalogueSearch(e.target.value)} style={{ width: "100%", padding: "10px 40px", borderRadius: "8px", border: "1px solid #ddd" }} />
            </div>

            <div style={{ display: "flex", gap: "2rem" }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ marginBottom: "1rem", fontSize: "1.25rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <GraduationCap size={22} /> Formations disponibles ({filteredFormations.length})
                </h2>
                <div style={{ maxHeight: "500px", overflowY: "auto" }}>
                  {filteredFormations.length === 0 ? (
                    <div className="card" style={{ padding: "2rem", textAlign: "center", color: "#9ca3af" }}>
                      <p>Aucune formation disponible</p>
                    </div>
                  ) : (
                    filteredFormations.map((formation) => (
                      <div
                        key={formation.id}
                        className="card"
                        style={{ marginBottom: "0.75rem", padding: "1rem", cursor: "pointer" }}
                        onClick={() => setSelectedItem({ type: 'formation', item: formation })}
                      >
                        <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600" }}>{formation.title}</h3>
                        {formation.description && (
                          <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: "0.5rem 0", lineHeight: "1.4" }}>
                            {formation.description.length > 80 ? formation.description.slice(0, 80) + "..." : formation.description}
                          </p>
                        )}
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "1rem",
                          fontSize: "0.85rem",
                          color: "#374151"
                        }}>
                          <span>📚 {formation.cours?.length || 0} Cours</span>
                          <span>📖 {(formation.cours || []).reduce((acc: number, c: any) => acc + (c.lecons?.length || 0), 0)} Lecons</span>
                          <span>📝 {(formation.cours || []).reduce((acc: number, c: any) => acc + ((c.lecons || []).filter((l: any) => l.quizId).length), 0)} Quiz</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <h2 style={{ marginBottom: "1rem", fontSize: "1.25rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <BookOpen size={22} /> Cours disponibles ({filteredCours.length})
                </h2>
                <div style={{ maxHeight: "500px", overflowY: "auto" }}>
                  {filteredCours.length === 0 ? (
                    <div className="card" style={{ padding: "2rem", textAlign: "center", color: "#9ca3af" }}>
                      <p>Aucun cours disponible</p>
                    </div>
                  ) : (
                    filteredCours.map((cours) => (
                      <div
                        key={cours.id}
                        className="card"
                        style={{ marginBottom: "0.75rem", padding: "1rem", cursor: "pointer" }}
                        onClick={() => setSelectedItem({ type: 'cours', item: cours as any })}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "600" }}>{cours.title}</h3>
                          {cours.categorie && (
                            <span style={{ backgroundColor: "#059669", color: "white", padding: "0.125rem 0.5rem", borderRadius: "4px", fontSize: "0.7rem" }}>
                              {cours.categorie.name}
                            </span>
                          )}
                        </div>
                        {cours.description && (
                          <p style={{ color: "#6b7280", fontSize: "0.85rem", margin: "0.5rem 0", lineHeight: "1.4" }}>
                            {cours.description.length > 80 ? cours.description.slice(0, 80) + "..." : cours.description}
                          </p>
                        )}
                        <div style={{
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
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ flex: 1.5, display: activeTab === "accueil" ? "none" : "block" }}>
          {/* Affichage des formations */}
          {activeTab === "formation" && (
            <>
              <h2 style={{ marginBottom: "1rem", fontSize: "1.5rem", fontWeight: "bold", color: "var(--text-main)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <GraduationCap size={24} /> Mes formations
              </h2>
              <div style={{
                maxHeight: "600px",
                overflowY: "auto",
                paddingRight: "0.5rem",
                scrollbarWidth: "thin",
                scrollbarColor: "#059669 #e5e7eb"
              }}>
                {formations.length === 0 ? (
                  <div className="card" style={{ padding: "2rem", textAlign: "center", color: "#9ca3af" }}>
                    <GraduationCap size={48} style={{ marginBottom: "1rem", opacity: 0.5 }} />
                    <p>Aucune formation disponible</p>
                  </div>
                ) : (
                  formations.map((formation) => (
                    <div
                      key={formation.id}
                      className="card"
                      style={{ marginBottom: "1rem", padding: "1rem", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
                      onClick={() => navigate(`/dashboard/formation/${formation.id}`)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "";
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                        <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <GraduationCap size={18} color="#059669" />
                          {formation.title}
                        </h3>
                      </div>
                      {formation.description && (
                        <p style={{
                          color: "#6b7280",
                          fontSize: "0.9rem",
                          marginBottom: "0.75rem",
                          lineHeight: "1.4"
                        }}>
                          {formation.description}
                        </p>
                      )}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        fontSize: "0.85rem",
                        color: "#374151"
                      }}>
                        <span>📚 {formation.cours?.length || 0} Cours</span>
                        <span>📖 {(formation.cours || []).reduce((acc: number, c: any) => acc + (c.lecons?.length || 0), 0)} Lecons</span>
                        <span>📝 {(formation.cours || []).reduce((acc: number, c: any) => acc + ((c.lecons || []).filter((l: any) => l.quizId).length), 0)} Quiz</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* Affichage de l'onglet Quiz */}
          {activeTab === "quiz" && (
            <>
              {selectedQuizId ? (
                <StudentQuiz
                  quizId={selectedQuizId}
                  onClose={() => {
                    const quiz = quizList.find(q => q.quizId === selectedQuizId);
                    if (quiz) {
                      navigate(`/dashboard/cours/${quiz.coursId}`);
                    } else {
                      setSelectedQuizId(null);
                    }
                  }}
                />
              ) : (
                <>
                  <h2 style={{ marginBottom: "1rem", fontSize: "1.5rem", fontWeight: "bold", color: "var(--text-main)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <ClipboardList size={24} /> Mes quiz
                  </h2>
                  <div style={{
                    maxHeight: "600px",
                    overflowY: "auto",
                    paddingRight: "0.5rem",
                    scrollbarWidth: "thin",
                    scrollbarColor: "#059669 #e5e7eb"
                  }}>
                    {quizList.length === 0 ? (
                      <div className="card" style={{ padding: "2rem", textAlign: "center", color: "#9ca3af" }}>
                        <ClipboardList size={48} style={{ marginBottom: "1rem", opacity: 0.5 }} />
                        <p>Aucun quiz disponible</p>
                        <p style={{ fontSize: "0.85rem" }}>Les quiz apparaitront ici lorsque vos cours en contiendront.</p>
                      </div>
                    ) : (
                      quizList.map((q) => (
                        <div
                          key={q.quizId}
                          className="card"
                          style={{ marginBottom: "1rem", padding: "1rem", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
                          onClick={() => setSelectedQuizId(q.quizId)}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-2px)";
                            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "";
                          }}
                        >
                          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                            <ClipboardList size={18} color="#059669" />
                            Quiz — {q.leconTitle}
                          </h3>
                          <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.85rem", color: "#374151" }}>
                            <span>📚 {q.coursTitle}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </>
          )}

          {/* Affichage des cours */}
          {activeTab === "cours" && (
            <>
              <h2 style={{ marginBottom: "1rem", fontSize: "1.5rem", fontWeight: "bold", color: "var(--text-main)" }}>
                Historique des cours
              </h2>
              <div style={{
                maxHeight: "600px",
                overflowY: "auto",
                paddingRight: "0.5rem",
                scrollbarWidth: "thin",
                scrollbarColor: "#059669 #e5e7eb"
              }}>
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="card"
                    style={{ marginBottom: "1rem", padding: "1rem", cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }}
                    onClick={() => navigate(`/dashboard/cours/${course.id}`)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "600" }}>{course.title}</h3>
                      <span style={{
                        backgroundColor: "#059669",
                        color: "white",
                        padding: "0.25rem 0.5rem",
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: "500"
                      }}>
                        {course.categorieName}
                      </span>
                    </div>
                    <p style={{
                      color: "#6b7280",
                      fontSize: "0.9rem",
                      marginBottom: "0.75rem",
                      lineHeight: "1.4"
                    }}>
                      {course.description}
                    </p>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      fontSize: "0.85rem",
                      color: "#374151"
                    }}>
                      <span>📖 {course.lessonCount} Lecons</span>
                      <span>📝 {course.quizCount || 0} Quiz</span>
                    </div>
                  </div>
                  <p style={{ margin: "8px 0", fontSize: "0.9rem", fontWeight: "600", color: "#059669" }}>
                    Formateur : {item.teacherName || getTeacherName(item)}
                  </p>
                  <p style={{ color: "#6b7280", fontSize: "0.85rem" }}>
                    {item.description ? `${item.description.slice(0, 100)}...` : "Aucune description disponible."}
                  </p>
                </div>
              ))}
              {(activeTab === "cours" ? courses : formations).length === 0 && !loading && (
                <p>Vous n'avez pas encore d'inscriptions dans cette catégorie.</p>
              )}
            </div>
          </div>
        )}
      </main>

      {selectedItem && (
        <div className="modal-overlay" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 2000 }}>
          <div className="modal-content" style={{ background: "white", padding: "2rem", borderRadius: "12px", maxWidth: "500px", width: "90%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0 }}>{selectedItem.item.title}</h2>
              <X onClick={() => setSelectedItem(null)} style={{ cursor: "pointer" }} />
            </div>

            {selectedItem.item.description && (
              <p style={{ color: "#6b7280", lineHeight: "1.6", marginBottom: "1.5rem" }}>
                {selectedItem.item.description}
              </p>
            )}

            {selectedItem.type === 'formation' && (selectedItem.item as Formation).cours && (
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1rem", fontWeight: "600", marginBottom: "0.75rem" }}>
                  Cours inclus ({(selectedItem.item as Formation).cours.length})
                </h3>
                <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#374151" }}>
                  {(selectedItem.item as Formation).cours.slice(0, 5).map((c) => (
                    <li key={c.id} style={{ marginBottom: "0.25rem" }}>{c.title}</li>
                  ))}
                  {(selectedItem.item as Formation).cours.length > 5 && (
                    <li style={{ color: "#9ca3af" }}>+ {(selectedItem.item as Formation).cours.length - 5} autres cours</li>
                  )}
                </ul>
              </div>
            )}

            {selectedItem.type === 'cours' && (selectedItem.item as Cours).lecons && (
              <div style={{ marginBottom: "1.5rem", display: "flex", gap: "1rem", fontSize: "0.9rem", color: "#374151" }}>
                <span>📖 {(selectedItem.item as Cours).lecons?.length || 0} Lecons</span>
                <span>📝 {((selectedItem.item as Cours).lecons || []).filter((l: any) => l.quizId).length} Quiz</span>
              </div>
            </div>

            <p style={{ color: "#4b5563", marginBottom: "1.5rem" }}>{selectedItem.item.description || "Découvrez le contenu de cette ressource pédagogique."}</p>
            
            <button 
              className="btn-primary" 
              onClick={() => handleInscription(selectedItem.type, selectedItem.item.id)}
              disabled={inscriptionLoading}
              style={{ width: "100%", padding: "12px", background: "#059669", color: "white", border: "none", borderRadius: "8px", fontWeight: "bold" }}
            >
              {inscriptionLoading ? "Inscription en cours..." : "Confirmer mon inscription"}
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="toast-error" style={{ position: "fixed", bottom: "20px", right: "20px", background: errorMessage.includes("réussie") ? "#059669" : "#ef4444", color: "white", padding: "10px 20px", borderRadius: "8px", zIndex: 3000 }}>
          {errorMessage}
        </div>
      )}
    </div>
  );
}