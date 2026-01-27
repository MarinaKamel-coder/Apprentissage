import React, { useState, useEffect } from "react";
import {
  Mail,
  Search,
  Heart,
  Moon,
  Sun,
  Play,
  LogOut,
} from "lucide-react";
import type { User } from '../../types/user';
import { Role } from '../../types/role';
import "../../style/DashboardStudent.css";

// ===== TYPES INLINE =====
interface Categorie {
  id: string;
  name: string;
}

interface Lecon {
  id: string;
  title: string;
  description?: string;
}

interface CoursFromAPI {
  id: string;
  title: string;
  description?: string;
  teacherId: string;
  categorieId: string;
  categorie?: Categorie;
  lecons?: Lecon[];
  formationId?: string;
  createdAt: string;
  modifiedAt: string;
}

interface CoursDisplay extends CoursFromAPI {
  teacherName?: string;
  progress?: number;
}

interface Suggestion {
  id: number;
  title: string;
  description: string;
  rating: number;
  isFavorited: boolean;
}

interface Props {
  user: User;
  onLogout: () => void;
}

export function DashboardStudent({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState("cours");
  const [searchQuery, setSearchQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  
  const [cours, setCours] = useState<CoursDisplay[]>([]);
  const [loadingCours, setLoadingCours] = useState(true);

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

  // ===== CHARGEMENT AUTOMATIQUE DEPUIS L'API EXISTANTE =====
  useEffect(() => {
    const API_URL = 'http://localhost:5000/api/cours';
    
    fetch(API_URL)
      .then(res => {
        if (!res.ok) throw new Error('Erreur API');
        return res.json();
      })
      .then((data: CoursFromAPI[]) => {
        console.log('📚 Cours chargés depuis la BDD:', data);
        
        // Transformer les cours pour l'affichage
        const coursAvecDisplay: CoursDisplay[] = data.map((c, index) => ({
          ...c,
          teacherName: "Enseignant", // Fallback car backend n'envoie pas teacher
          progress: Math.floor(Math.random() * 100), // Progression fictive pour le moment
        }));
        
        setCours(coursAvecDisplay);
      })
      .catch(error => {
        console.warn('⚠️ Impossible de charger les cours, utilisation des données de test', error);
        setCours(getDefaultCours());
      })
      .finally(() => {
        setLoadingCours(false);
      });
  }, []);

  // Données par défaut si l'API échoue
  const getDefaultCours = (): CoursDisplay[] => [
    {
      id: "1",
      title: "Introduction à React",
      description: "Apprenez les bases de React et TypeScript",
      teacherId: "teacher1",
      teacherName: "Marie Dubois",
      categorieId: "cat1",
      categorie: { id: "cat1", name: "Développement Web" },
      lecons: [{} as any, {} as any, {} as any],
      progress: 55,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
    {
      id: "2",
      title: "Maîtriser TypeScript",
      description: "Devenez expert en TypeScript",
      teacherId: "teacher2",
      teacherName: "Jean Martin",
      categorieId: "cat1",
      categorie: { id: "cat1", name: "Développement Web" },
      lecons: [{} as any, {} as any],
      progress: 35,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
    {
      id: "3",
      title: "Design UI/UX Avancé",
      description: "Apprenez les principes du design moderne",
      teacherId: "teacher3",
      teacherName: "Sophie Laurent",
      categorieId: "cat2",
      categorie: { id: "cat2", name: "Design" },
      lecons: [{} as any, {} as any, {} as any, {} as any],
      progress: 75,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
    {
      id: "4",
      title: "Node.js et Express",
      description: "Développement backend avec Node.js",
      teacherId: "teacher1",
      teacherName: "Marie Dubois",
      categorieId: "cat3",
      categorie: { id: "cat3", name: "Backend" },
      lecons: [{} as any, {} as any, {} as any],
      progress: 20,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
    {
      id: "5",
      title: "Python pour Data Science",
      description: "Analyse de données avec Python et Pandas",
      teacherId: "teacher4",
      teacherName: "Pierre Rousseau",
      categorieId: "cat4",
      categorie: { id: "cat4", name: "Data Science" },
      lecons: [{} as any, {} as any, {} as any, {} as any, {} as any],
      progress: 60,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
    {
      id: "6",
      title: "Git et GitHub",
      description: "Maîtrisez le contrôle de version",
      teacherId: "teacher2",
      teacherName: "Jean Martin",
      categorieId: "cat1",
      categorie: { id: "cat1", name: "Développement Web" },
      lecons: [{} as any, {} as any],
      progress: 90,
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString()
    },
  ];

  const suggestions: Suggestion[] = [
    {
      id: 1,
      title: "Suggest 1",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 3,
      isFavorited: false,
    },
    {
      id: 2,
      title: "Suggest 2",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 5,
      isFavorited: false,
    },
    {
      id: 3,
      title: "Suggest 3",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 3,
      isFavorited: false,
    },
    {
      id: 4,
      title: "Suggest 4",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 5,
      isFavorited: false,
    },
    {
      id: 5,
      title: "Suggest 5",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 1,
      isFavorited: false,
    },
    {
      id: 6,
      title: "Suggest 6",
      description: "Aenean consectetur odio in condimentum tristique.",
      rating: 5,
      isFavorited: false,
    },
  ];

  // Page Support
  if (showSupport) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f9fafb" }}>
        <header style={{
          background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
          color: "white",
          padding: "2rem",
          textAlign: "center" as const
        }}>
          <button 
            onClick={() => setShowSupport(false)}
            style={{
              background: "rgba(255, 255, 255, 0.2)",
              color: "white",
              border: "none",
              padding: "0.75rem 1.5rem",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600" as const,
              marginBottom: "1rem"
            }}
          >
            ← Retour au tableau de bord
          </button>
          <h1 style={{ fontSize: "2rem", margin: "1rem 0 0.5rem 0" }}>Centre d'aide et support</h1>
          <p style={{ fontSize: "1.1rem", opacity: 0.9 }}>Nous sommes là pour vous aider</p>
        </header>
        
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
          <div style={{ background: "white", padding: "2rem", borderRadius: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
            <h2 style={{ fontSize: "1.75rem", marginBottom: "1.5rem", color: "#111827" }}>Nous contacter</h2>
            <form onSubmit={(e) => { e.preventDefault(); alert("Message envoyé ! Nous vous répondrons bientôt."); }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ fontWeight: "600" as const, marginBottom: "0.5rem", display: "block", color: "#374151" }}>Objet</label>
                <input 
                  type="text" 
                  placeholder="Ex: Problème d'accès à un cours"
                  required
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem"
                  }}
                />
              </div>
              
              <div style={{ marginBottom: "1.5rem" }}>
                <label style={{ fontWeight: "600" as const, marginBottom: "0.5rem", display: "block", color: "#374151" }}>Message</label>
                <textarea 
                  placeholder="Décrivez votre problème ou votre question..."
                  rows={6}
                  required
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "8px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical" as const
                  }}
                />
              </div>
              
              <button 
                type="submit"
                style={{
                  background: "#059669",
                  color: "white",
                  border: "none",
                  padding: "1rem 2rem",
                  borderRadius: "8px",
                  fontSize: "1rem",
                  fontWeight: "600" as const,
                  cursor: "pointer"
                }}
              >
                Envoyer le message
              </button>
            </form>
            
            <div style={{ marginTop: "3rem" }}>
              <h3 style={{ fontSize: "1.5rem", marginBottom: "1rem", color: "#111827" }}>Coordonnées</h3>
              <p style={{ color: "#6b7280", marginBottom: "0.5rem" }}><strong>Email:</strong> support@apprentissage.com</p>
              <p style={{ color: "#6b7280" }}><strong>Téléphone:</strong> +1 (555) 123-4567</p>
            </div>
          </div>
        </div>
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

  if (loadingCours) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '1.5rem',
        color: '#059669'
      }}>
        Chargement du dashboard...
      </div>
    );
  }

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
            <div style={{ position: "relative" }}>
              <button 
                className="btn" 
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <span>👤</span>
                {user.firstName} {user.lastName}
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
                    {user.firstName} {user.lastName}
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
                      alert("Mon profil");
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
        <div style={{ flex: 1.5 }}>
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
            {cours.map((course) => (
              <div key={course.id} className="card" style={{ marginBottom: "1rem" }}>
                <h3>{course.title}</h3>
                <div style={{ position: "relative" }}>
                  <img
                    src={`https://images.unsplash.com/photo-${Math.abs(course.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 10000}?w=800&h=450&fit=crop`}
                    alt={course.title}
                    style={{ 
                      width: "100%", 
                      height: "180px",
                      objectFit: "cover",
                      borderRadius: "8px" 
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop";
                    }}
                  />
                  <>
                    <div style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      backgroundColor: "rgba(0, 0, 0, 0.6)",
                      borderRadius: "50%",
                      width: "50px",
                      height: "50px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer"
                    }}>
                      <Play size={24} color="white" />
                    </div>
                    <div style={{
                      position: "absolute",
                      bottom: "8px",
                      right: "8px",
                      backgroundColor: "rgba(0, 0, 0, 0.8)",
                      color: "white",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      fontSize: "0.85rem",
                      fontWeight: "600"
                    }}>
                      {course.lecons?.length || 0} leçons
                    </div>
                  </>
                </div>
                {course.description && (
                  <p style={{ 
                    fontSize: "0.9rem", 
                    color: "#6b7280", 
                    marginTop: "0.5rem",
                    marginBottom: "0.5rem" 
                  }}>
                    {course.description}
                  </p>
                )}
                {course.teacherName && (
                  <p style={{ 
                    fontSize: "0.85rem", 
                    color: "#9ca3af",
                    marginBottom: "0.5rem"
                  }}>
                    Par {course.teacherName}
                  </p>
                )}
                {course.categorie && (
                  <span style={{
                    display: "inline-block",
                    padding: "0.25rem 0.75rem",
                    backgroundColor: "#e0f2fe",
                    color: "#0369a1",
                    borderRadius: "12px",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    marginBottom: "0.5rem"
                  }}>
                    {course.categorie.name}
                  </span>
                )}
                {course.progress !== undefined && (
                  <div style={{
                    width: "100%",
                    height: "6px",
                    backgroundColor: "#e5e7eb",
                    borderRadius: "3px",
                    overflow: "hidden",
                    marginTop: "0.75rem"
                  }}>
                    <div style={{
                      width: `${course.progress}%`,
                      height: "100%",
                      backgroundColor: "#059669",
                      transition: "width 0.3s ease"
                    }}></div>
                  </div>
                )}
              </div>
            ))}
          </div>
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

          <h3 style={{ margin: "1rem 0" }}>Tendance</h3>
          <div className="suggestions-grid">
            {suggestions.map((s) => (
              <div key={s.id} className="card">
                <h4>{s.title}</h4>
                <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>{s.description}</p>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem" }}>
                  {renderStars(s.rating)}
                  <button onClick={() => toggleFavorite(s.id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                    <Heart fill={favorites.includes(s.id) ? "#ef4444" : "none"} color="#ef4444" size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
