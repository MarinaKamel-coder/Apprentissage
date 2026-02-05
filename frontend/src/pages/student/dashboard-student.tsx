import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Moon, Sun, Play, LogOut, GraduationCap, BookOpen, Search, X } from "lucide-react";
import type { CourseUI as Course } from '../../types/cours-ui';
import type { Suggestion } from '../../types/suggestion';
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';
import type { User } from '../../types/user';
import type { DashboardStudentProps as Props } from '../../types/dashboard';
import { Support } from '../Support';
import "../../style/DashboardStudent.css";
import { ProfileModal } from '../../components/ProfileModal';



export function DashboardStudent({ user, onLogout }: Props) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("cours");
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


  const avatarSrc = currentUser?.avatarUrl
    ? `http://localhost:3000${currentUser.avatarUrl}`
    : "/assets/avatar-placeholder.png"; // frontend placeholder


  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fav) => fav !== id) : [...prev, id]
    );
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.setAttribute(
      "data-theme",
      !darkMode ? "dark" : "light"
    );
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

  // Récupérer le token
  const getToken = () => {
    return localStorage.getItem("token"); //  token stored separately
  };
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);


  // Charger les cours et formations auxquels l'étudiant est inscrit
  useEffect(() => {
    let mounted = true;
    setLoading(true);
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
            return {
              id: cours.id,
              title: cours.title,
              description: cours.description || "Aucune description",
              thumbnail: "/placeholder-course.jpg",
              progress: 0,
              type: hasVideo ? "video" as const : "image" as const,
              categorieName: cours.categorie?.name || "Sans catégorie",
              lessonCount: cours.lecons?.length || 0,
              hasVideo,
            };
          });
        setCourses(coursInscrits);

        // Extraire les formations inscrites
        const formationsInscrites = data
          .filter((inscription: any) => inscription.formation)
          .map((inscription: any) => inscription.formation);
        setFormations(formationsInscrites);

        setSuggestions([]);
      })
      .catch((err) => {
        if (mounted) setErrorMessage(err.message);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);


  // Charger le catalogue (cours et formations non inscrits)
  useEffect(() => {
    if (activeTab !== "accueil") return;

    const token = getToken();
    let mounted = true;
    fetch("/api/inscriptions/catalogue", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error("Échec du chargement du catalogue");
        return res.json();
      })
      .then((data) => {
        if (mounted) {
          setCatalogueCours(data.cours || []);
          setCatalogueFormations(data.formations || []);
        }
      })
      .catch((err) => {
        if (mounted) console.error(err);
      });
    return () => {
      mounted = false;
    };
  }, [activeTab]);

  // Fonction d'inscription
  const handleInscription = async (type: 'cours' | 'formation', id: string) => {
    setInscriptionLoading(true);
    const token = getToken();
    try {
      const res = await fetch(`/api/inscriptions/${type}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(type === 'cours' ? { coursId: id } : { formationId: id })
      });
      if (!res.ok) {
        const data = await res.json();
        setErrorMessage(data.message || "Erreur lors de l'inscription");
        return;
      }
      setErrorMessage("Inscription réussie !");
      setSelectedItem(null);
      // Recharger le catalogue
      setActiveTab("cours");
      setTimeout(() => setActiveTab("accueil"), 100);
    } catch (err) {
      setErrorMessage("Erreur lors de l'inscription");
    } finally {
      setInscriptionLoading(false);
    }
  };

  // Filtrer le catalogue selon la recherche
  const filteredCours = catalogueCours.filter(c =>
    c.title.toLowerCase().includes(catalogueSearch.toLowerCase()) ||
    (c.description?.toLowerCase().includes(catalogueSearch.toLowerCase()))
  );
  const filteredFormations = catalogueFormations.filter(f =>
    f.title.toLowerCase().includes(catalogueSearch.toLowerCase()) ||
    (f.description?.toLowerCase().includes(catalogueSearch.toLowerCase()))
  );

  // Si on est sur la page Support, afficher le composant Support
  if (showSupport) {
    return <Support user={user} onBack={() => setShowSupport(false)} />;
  }

  if (loading) {
    return (
      <div className="dashboard-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <p>Chargement...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh" }}>
        <p style={{ color: "#ef4444" }}>Erreur: {error}</p>
      </div>
    );
  }

  const renderStars = (rating: number) => (
    <div style={{ display: "flex", gap: "2px" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          style={{ width: "16px", height: "16px", color: "#fbbf24" }}
          fill={star <= rating ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1>apprentisSage</h1>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button onClick={toggleDarkMode} className="btn">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="btn" style={{ position: "relative" }}>
              🔔
              <span style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                backgroundColor: "#ef4444",
                color: "white",
                borderRadius: "50%",
                width: "18px",
                height: "18px",
                fontSize: "0.7rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold"
              }}>
                3
              </span>
            </button>
            <div 
              style={{ position: "relative" }}
            >
            {/* Profile dropdown button */}
              <button
              className="btn"
              style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <img
                src={avatarSrc}
                alt="Avatar"
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
              {currentUser.firstName}
            </button>

            {showProfileMenu && (
              <div style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: "0.5rem",
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                minWidth: "200px",
                zIndex: 1000
              }}>
                <div style={{
                  padding: "0.75rem 1rem",
                  borderBottom: "1px solid #e5e7eb",
                  color: "#111827",
                  fontWeight: "600"
                }}>
                  {currentUser.firstName} {currentUser.lastName}
                </div>
                <button 
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    textAlign: "left",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: "#111827",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  onClick={() => {
                    setShowProfileModal(true); // Open ProfileModal
                    setShowProfileMenu(false);
                  }}
                >
                  👤 Mon profil
                </button>
                <button 
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    textAlign: "left",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: "#111827",
                    transition: "background-color 0.2s"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#f3f4f6"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  onClick={() => {
                    alert("Paramètres");
                    setShowProfileMenu(false);
                  }}
                >
                  ⚙️ Paramètres
                </button>
                <button 
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    textAlign: "left",
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                    color: "#ef4444",
                    transition: "background-color 0.2s",
                    borderTop: "1px solid #e5e7eb"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#fef2f2"}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                  onClick={() => {
                    onLogout();
                    setShowProfileMenu(false);
                  }}
                >
                  <LogOut size={16} style={{ display: "inline", marginRight: "0.5rem" }} />
                  Déconnexion
                </button>
              </div>
            )}

            {/* Render ProfileModal */}
            {showProfileModal && (
              <ProfileModal
                user={currentUser}
                onClose={() => setShowProfileModal(false)}
                onUpdate={(updatedUser) => {
                  localStorage.setItem("user", JSON.stringify(updatedUser));
                  setCurrentUser(updatedUser); // <— THIS is key
                }}
              />
            )}

            </div>
          </div>
        </div>
      </header>

      <nav className="dashboard-nav">
        {["Accueil", "Cours", "Formation", "Quiz", "Support"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab.toLowerCase() ? "active" : ""}
            onClick={() => {
              if (tab === "Support") {
                setShowSupport(true);
              } else {
                setActiveTab(tab.toLowerCase());
              }
            }}
          >
            {tab}
          </button>
        ))}
      </nav>

      <main className="dashboard-main">
        {/* Affichage du catalogue (Accueil) */}
        {activeTab === "accueil" && (
          <div style={{ width: "100%", padding: "0 1rem" }}>
            {/* Barre de recherche */}
            <div style={{ marginBottom: "1.5rem", position: "relative" }}>
              <Search size={20} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }} />
              <input
                type="text"
                placeholder="Rechercher un cours ou une formation..."
                value={catalogueSearch}
                onChange={(e) => setCatalogueSearch(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem 1rem 0.75rem 2.5rem",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  fontSize: "1rem"
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "2rem" }}>
              {/* Colonne gauche: Formations */}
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
                        <span style={{ fontSize: "0.8rem", color: "#059669" }}>
                          <BookOpen size={14} style={{ display: "inline", marginRight: "4px" }} />
                          {formation.cours?.length || 0} cours
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Colonne droite: Cours */}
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
                        <span style={{ fontSize: "0.8rem", color: "#374151" }}>
                          📚 {cours.lecons?.length || 0} leçon{(cours.lecons?.length || 0) > 1 ? "s" : ""}
                        </span>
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
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <BookOpen size={14} /> {formation.cours?.length || 0} cours
                        </span>
                        {formation.inheritedCategories?.length > 0 && (
                          <div style={{ display: "flex", gap: "0.25rem" }}>
                            {formation.inheritedCategories.slice(0, 2).map((cat) => (
                              <span key={cat.id} style={{
                                backgroundColor: "#ecfdf5",
                                color: "#059669",
                                padding: "0.125rem 0.5rem",
                                borderRadius: "4px",
                                fontSize: "0.75rem"
                              }}>
                                {cat.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {/* Affichage des cours (par défaut) */}
          {activeTab !== "formation" && (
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
                      <span>📚 {course.lessonCount} leçon{(course.lessonCount ?? 0) > 1 ? "s" : ""}</span>
                      {course.type === "video" && (
                        <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                          <Play size={14} /> Vidéo disponible
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <input
              type="text"
              placeholder="Sujet"
              className="input-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button className="btn">Search</button>
          </div>

          <div className="suggestions-grid">
            {suggestions.map((suggestion) => (
              <div key={suggestion.id} className="card">
                <h4>{suggestion.title}</h4>
                <p>{suggestion.description}</p>
                {renderStars(suggestion.rating)}
                <button
                  onClick={() => toggleFavorite(suggestion.id)}
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                >
                  <Heart fill={favorites.includes(suggestion.id) ? "#ef4444" : "none"} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modal d'inscription */}
      {selectedItem && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000
          }}
          onClick={() => setSelectedItem(null)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "2rem",
              maxWidth: "500px",
              width: "90%",
              maxHeight: "80vh",
              overflowY: "auto"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                {selectedItem.type === 'formation' ? <GraduationCap size={24} color="#059669" /> : <BookOpen size={24} color="#059669" />}
                {selectedItem.item.title}
              </h2>
              <button
                onClick={() => setSelectedItem(null)}
                style={{ background: "none", border: "none", cursor: "pointer", padding: "0.5rem" }}
              >
                <X size={24} color="#6b7280" />
              </button>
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
              <div style={{ marginBottom: "1.5rem" }}>
                <p style={{ color: "#374151" }}>
                  📚 {(selectedItem.item as Cours).lecons?.length || 0} leçon{((selectedItem.item as Cours).lecons?.length || 0) > 1 ? "s" : ""}
                </p>
              </div>
            )}

            <button
              onClick={() => handleInscription(selectedItem.type, selectedItem.item.id)}
              disabled={inscriptionLoading}
              style={{
                width: "100%",
                padding: "0.875rem",
                backgroundColor: inscriptionLoading ? "#9ca3af" : "#059669",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: inscriptionLoading ? "not-allowed" : "pointer"
              }}
            >
              {inscriptionLoading ? "Inscription en cours..." : "S'inscrire"}
            </button>
          </div>
          
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
        </div>
      )}

    </div>
  );
}
