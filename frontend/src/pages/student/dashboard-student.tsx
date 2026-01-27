import React, { useState } from "react";
import {
  Globe,
  Mail,
  Search,
  Heart,
  Moon,
  Sun,
  Play,
  Volume2,
  Maximize,
  MoreVertical,
  ChevronDown,
  LogOut,
} from "lucide-react";
import type { User } from '../../types/user';
import { Support } from './Support';
// import "../../style/DashboardStudent.css";

interface Course {
  id: number;
  title: string;
  thumbnail: string;
  description: string;
  progress: number;
  type: "image" | "video";
  duration?: string;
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

  const courses: Course[] = [
    {
      id: 1,
      title: "Introduction à React",
      thumbnail:
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop",
      description: "Lorem ipsum dolor sit amet, adipiscing elit.",
      progress: 55,
      type: "video",
      duration: "12:30",
    },
    {
      id: 2,
      title: "Maîtriser TypeScript",
      thumbnail:
        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&h=450&fit=crop",
      description: "Lorem ipsum dolor sit amet, adipiscing elit.",
      progress: 35,
      type: "video",
      duration: "18:45",
    },
    {
      id: 3,
      title: "Design UI/UX Avancé",
      thumbnail:
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=450&fit=crop",
      description: "Apprenez les principes du design moderne.",
      progress: 75,
      type: "video",
      duration: "25:15",
    },
    {
      id: 4,
      title: "Node.js et Express",
      thumbnail:
        "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&h=450&fit=crop",
      description: "Développement backend avec Node.js.",
      progress: 20,
      type: "video",
      duration: "32:10",
    },
    {
      id: 5,
      title: "Python pour Data Science",
      thumbnail:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=450&fit=crop",
      description: "Analyse de données avec Python et Pandas.",
      progress: 60,
      type: "video",
      duration: "45:20",
    },
    {
      id: 6,
      title: "Git et GitHub",
      thumbnail:
        "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800&h=450&fit=crop",
      description: "Maîtrisez le contrôle de version.",
      progress: 90,
      type: "video",
      duration: "15:30",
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
      rating: 3,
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

  // Si on est sur la page Support, afficher le composant Support
  if (showSupport) {
    return <Support user={user} onBack={() => setShowSupport(false)} />;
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
            {courses.map((course) => (
              <div key={course.id} className="card" style={{ marginBottom: "1rem" }}>
                <h3>{course.title}</h3>
                <div style={{ position: "relative" }}>
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    style={{ 
                      width: "100%", 
                      height: "180px",
                      objectFit: "cover",
                      borderRadius: "8px" 
                    }}
                  />
                  {course.type === "video" && (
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
                        {course.duration}
                      </div>
                    </>
                  )}
                </div>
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
    </div>
  );
}
