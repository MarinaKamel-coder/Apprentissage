import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Moon, Sun, LogOut, GraduationCap, BookOpen, Search, X, User as UserIcon, ClipboardList } from "lucide-react";
import type { User } from '../../types/user';
import type { Formation } from '../../types/formation';
import type { DashboardStudentProps as Props } from '../../types/dashboard';
import { Support } from '../Support';
import "../../style/DashboardStudent.css";
import { API_BASE_URL } from '../../config';
import { ProfileModal } from '../../components/ProfileModal';
import StudentQuiz from '../../components/StudentQuiz';

export function DashboardStudent({ user, onLogout }: Props) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("accueil");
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
  const [searchScope, setSearchScope] = useState({ formations: true, courses: true, categories: true, teachers: true });
  const [selectedItem, setSelectedItem] = useState<{ type: 'cours' | 'formation'; item: any } | null>(null);
  const [inscriptionLoading, setInscriptionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Pagination individuelle pour Accueil
  const [formationsPage, setFormationsPage] = useState(1);
  const [coursPage, setCoursPage] = useState(1);
  const ITEMS_PER_PAGE = 8; // 2 colonnes x 4 lignes
  // Quiz states
  const [quizList, setQuizList] = useState<{ quizId: string; leconTitle: string; coursTitle: string; coursId: string }[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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

  // Récupération des inscriptions (Mes Cours / Mes Formations + quiz extraction)
  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const fetchInscriptions = () => {
      const token = getToken();
      fetch("/api/inscriptions", {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Erreur lors du chargement des inscriptions");
          return res.json();
        })
        .then((data) => {
          if (!mounted) return;

          const coursInscrits = data
            .filter((i: any) => i.cours)
            .map((i: any) => ({
              ...i.cours,
              teacherName: getTeacherName(i.cours),
              categorieName: i.cours.categorie?.name || "Sans catégorie",
              lessonCount: i.cours.lecons?.length || 0,
            }));

          const formationsInscrites = data
            .filter((i: any) => i.formation)
            .map((i: any) => ({
              ...i.formation,
              teacherName: getTeacherName(i.formation)
            }));

          setCourses(coursInscrits);
          setFormations(formationsInscrites);

          // Extraire les quiz disponibles depuis les leçons des cours inscrits
          const quizzes: { quizId: string; leconTitle: string; coursTitle: string; coursId: string }[] = [];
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
        })
        .catch((err) => mounted && setErrorMessage(err.message))
        .finally(() => mounted && setLoading(false));
    };

    fetchInscriptions();
    const interval = setInterval(fetchInscriptions, 30000);

    return () => { mounted = false; clearInterval(interval); };
  }, [refreshTrigger]);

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
      // On redirige et on force un rafraîchissement propre
      setTimeout(() => window.location.reload(), 1000);
    } catch (err) {
      setErrorMessage("Erreur lors de l'inscription");
    } finally {
      setInscriptionLoading(false);
    }
  };

  const query = (catalogueSearch || '').trim().toLowerCase();
  // helper to remove accents and normalize for accent-insensitive search
  const normalize = (s: string) => (s || '').normalize('NFD').replace(/[^A-Za-z0-9\s]/g, '').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const qNorm = normalize(query);

  const filteredCours = catalogueCours.filter(c => {
    if (!query) return true;
    const titleMatch = (c.title || '').toLowerCase().includes(query);
    const categoryMatch = normalize(c.categorie?.name || 'Général').includes(qNorm);
    const teacherMatch = normalize(getTeacherName(c) || '').includes(qNorm);

    // If no scope selected, treat as all selected
    const anySelected = searchScope.courses || searchScope.categories || searchScope.teachers;
    const scope = anySelected ? searchScope : { formations: true, courses: true, categories: true, teachers: true };

    const checks: boolean[] = [];
    if (scope.courses) checks.push(titleMatch);
    if (scope.categories) checks.push(categoryMatch);
    if (scope.teachers) checks.push(teacherMatch);

    return checks.some(Boolean);
  });

  const filteredFormations = catalogueFormations.filter(f => {
    if (!query) return true;
    const titleMatch = normalize(f.title || '').includes(qNorm);
    const teacherMatch = normalize(getTeacherName(f) || '').includes(qNorm);
    const categoryNames = Array.isArray(f.inheritedCategories) && f.inheritedCategories.length ? f.inheritedCategories.map((cat: any) => normalize(cat.name || '')) : [normalize('Général')];
    const categoryMatch = categoryNames.some((n: string) => n.includes(qNorm));
    const courseTitleMatch = Array.isArray(f.cours) && f.cours.some((c: any) => normalize(c.title || '').includes(qNorm));

    const anySelected = searchScope.formations || searchScope.courses || searchScope.categories || searchScope.teachers;
    const scope = anySelected ? searchScope : { formations: true, courses: true, categories: true, teachers: true };

    const checks: boolean[] = [];
    if (scope.formations) checks.push(titleMatch);
    if (scope.teachers) checks.push(teacherMatch);
    if (scope.categories) checks.push(categoryMatch);
    if (scope.courses) checks.push(courseTitleMatch);

    return checks.some(Boolean);
  });

  if (showSupport) return <Support user={user} onBack={() => setShowSupport(false)} />;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="logo-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <img src="/assets/logo.jpg" alt="Logo" className="logo-img" style={{ width: 48, height: 48, borderRadius: 6 }} />
            <span className="logo-text" style={{ display: 'flex', gap: '0.25rem', alignItems: 'baseline', fontSize: '1.25rem', fontWeight: 700 }}>
              <span className="text-white">apprentis</span>
              <span className="text-green">Sage</span>
            </span>
          </div>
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

      <nav className="secondary-nav" style={{ backgroundColor: '#047857' }}>
        <div className="nav-container">
          <div className="nav-tabs">
            {["Accueil", "Cours", "Formation", "Quiz", "Support"].map((tab) => (
              <button
                type='button'
                key={tab}
                className={`nav-tab-item ${activeTab === tab.toLowerCase() ? 'active' : ''}`}
                onClick={() => tab === "Support" ? setShowSupport(true) : setActiveTab(tab.toLowerCase())}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="dashboard-main">
        {activeTab === "accueil" && (
          <div style={{ width: "100%" }}>
            <div style={{ marginBottom: "12px", display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: '#374151', marginLeft: '4px', fontWeight: 600 }}>Rechercher par :</div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginLeft: '6px' }}>
                  <label style={{ fontSize: '0.85rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input type="checkbox" style={{ accentColor: '#059669', width: 16, height: 16 }} checked={searchScope.formations} onChange={(e) => setSearchScope(s => ({ ...s, formations: e.target.checked }))} /> Formations
                  </label>
                  <label style={{ fontSize: '0.85rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input type="checkbox" style={{ accentColor: '#059669', width: 16, height: 16 }} checked={searchScope.courses} onChange={(e) => setSearchScope(s => ({ ...s, courses: e.target.checked }))} /> Cours
                  </label>
                  <label style={{ fontSize: '0.85rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input type="checkbox" style={{ accentColor: '#059669', width: 16, height: 16 }} checked={searchScope.categories} onChange={(e) => setSearchScope(s => ({ ...s, categories: e.target.checked }))} /> Catégories
                  </label>
                  <label style={{ fontSize: '0.85rem', display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input type="checkbox" style={{ accentColor: '#059669', width: 16, height: 16 }} checked={searchScope.teachers} onChange={(e) => setSearchScope(s => ({ ...s, teachers: e.target.checked }))} /> Enseignants
                  </label>
                </div>
              </div>

              <div className="search-bar-container" style={{ position: "relative" }}>
                <Search style={{ position: "absolute", left: "10px", top: "10px" }} size={18} color="#9ca3af" />
                <input type="text" placeholder="Rechercher dans le catalogue..." value={catalogueSearch} onChange={(e) => setCatalogueSearch(e.target.value)} style={{ width: "100%", padding: "10px 40px", borderRadius: "8px", border: "1px solid #ddd" }} />
              </div>
            </div>

            <div style={{ display: "flex", gap: "2rem" }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}><GraduationCap size={20}/> Formations disponibles</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                {filteredFormations.slice((formationsPage-1)*ITEMS_PER_PAGE, formationsPage*ITEMS_PER_PAGE).map(f => {
                  const courseCount = Array.isArray(f.cours) ? f.cours.length : 0;
                  const leconCount = Array.isArray(f.cours) ? f.cours.reduce((s: number, c: any) => s + ((Array.isArray(c.lecons) ? c.lecons.length : 0)), 0) : 0;
                  const quizCount = Array.isArray(f.cours) ? f.cours.reduce((s: number, c: any) => s + ((Array.isArray(c.lecons) ? c.lecons.filter((l: any) => l.quizId).length : 0)), 0) : 0;

                  return (
                    <div key={f.id} className="card catalogue-card" onClick={() => setSelectedItem({ type: 'formation', item: f })} style={{ cursor: "pointer", marginBottom: "10px", display: 'block' }}>
                      <div style={{ width: '100%', height: 120, overflow: 'hidden', borderRadius: 8, background: '#f3f4f6' }}>
                        {f.ImageUrl ? (
                          <img src={`${API_BASE_URL}${f.ImageUrl}`} alt={f.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}><GraduationCap size={36} /></div>
                        )}
                      </div>
                      <div style={{ padding: '8px 0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <h3 style={{ fontSize: "1rem", margin: 0 }}>{f.title}</h3>
                          <span className="badge" style={{ fontSize: '0.75rem' }}>{f.inheritedCategories?.[0]?.name || 'Général'}</span>
                        </div>
                        <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: "6px 0" }}>👨‍🏫 {getTeacherName(f)}</p>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.85rem', color: '#059669' }}>{`📚 ${courseCount === 1 ? 'Cour' : 'Cours'} ${courseCount}`}</span>
                          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>{`📖 ${leconCount === 1 ? 'Lecon' : 'Lecons'} ${leconCount}`}</span>
                          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>{`📝 ${quizCount === 1 ? 'Quiz' : 'Quizs'} ${quizCount}`}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>

                {/* Pagination formations (indépendante) */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '12px' }}>
                  <button className="page-arrow" onClick={() => setFormationsPage(p => Math.max(1, p - 1))} disabled={formationsPage === 1}>◀</button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Page</span>
                    <input type="number" value={formationsPage} onChange={(e) => {
                      const maxP = Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE));
                      const v = Math.max(1, Math.min(maxP, Number(e.target.value || 1)));
                      setFormationsPage(v);
                    }} style={{ width: '60px', textAlign: 'center' }} />
                    <span>/ {Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE))}</span>
                  </div>
                  <button className="page-arrow" onClick={() => setFormationsPage(p => Math.min(Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE)), p + 1))} disabled={formationsPage >= Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE))}>▶</button>
                </div>
              </div>

              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: "1.2rem", marginBottom: "1rem" }}><BookOpen size={20}/> Cours individuels</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                {filteredCours.slice((coursPage-1)*ITEMS_PER_PAGE, coursPage*ITEMS_PER_PAGE).map(c => {
                  const leconCount = Array.isArray(c.lecons) ? c.lecons.length : (c.lessonCount ?? 0);
                  const quizCount = Array.isArray(c.lecons) ? c.lecons.filter((l: any) => l.quizId).length : 0;

                  return (
                    <div key={c.id} className="card catalogue-card" onClick={() => setSelectedItem({ type: 'cours', item: c })} style={{ cursor: "pointer", marginBottom: "10px", display: 'block' }}>
                      <div style={{ width: '100%', height: 120, overflow: 'hidden', borderRadius: 8, background: '#f3f4f6' }}>
                        {c.ImageUrl ? (
                          <img src={`${API_BASE_URL}${c.ImageUrl}`} alt={c.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}><BookOpen size={36} /></div>
                        )}
                      </div>
                      <div style={{ padding: '8px 0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <h3 style={{ fontSize: "1rem", margin: 0 }}>{c.title}</h3>
                          {c.categorie?.name && <span className="badge" style={{ fontSize: '0.75rem' }}>{c.categorie.name}</span>}
                        </div>
                        <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: "6px 0" }}>👨‍🏫 {getTeacherName(c)}</p>
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '6px', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>{`📖 ${leconCount === 1 ? 'Lecon' : 'Lecons'} ${leconCount}`}</span>
                          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>{`📝 ${quizCount === 1 ? 'Quiz' : 'Quizs'} ${quizCount}`}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                </div>

                {/* Pagination cours (indépendante) */}
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '12px' }}>
                  <button className="page-arrow" onClick={() => setCoursPage(p => Math.max(1, p - 1))} disabled={coursPage === 1}>◀</button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>Page</span>
                    <input type="number" value={coursPage} onChange={(e) => {
                      const maxP = Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE));
                      const v = Math.max(1, Math.min(maxP, Number(e.target.value || 1)));
                      setCoursPage(v);
                    }} style={{ width: '60px', textAlign: 'center' }} />
                    <span>/ {Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE))}</span>
                  </div>
                  <button className="page-arrow" onClick={() => setCoursPage(p => Math.min(Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE)), p + 1))} disabled={coursPage >= Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE))}>▶</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {(activeTab === "cours" || activeTab === "formation") && (
          <div style={{ width: "100%" }}>
            <h2 style={{ marginBottom: "1rem" }}>{activeTab === "cours" ? "Mes Cours Inscrits" : "Mes Formations Suivies"}</h2>
            <div className="items-grid">
              {(activeTab === "cours" ? courses : formations).map((item) => (
                <div key={item.id} className="card" onClick={() => navigate(`/dashboard/${activeTab}/${item.id}`)} style={{ cursor: "pointer", marginBottom: "15px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h3 style={{ margin: 0 }}>{item.title}</h3>
                    {item.categorieName && <span className="badge">{item.categorieName}</span>}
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
            
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1.5rem", padding: "10px", background: "#f9fafb", borderRadius: "8px" }}>
              <div style={{ padding: "8px", background: "#e5e7eb", borderRadius: "50%" }}><UserIcon size={20}/></div>
              <div>
                <p style={{ margin: 0, fontWeight: "bold", fontSize: "0.9rem" }}>{getTeacherName(selectedItem.item)}</p>
                <p style={{ margin: 0, fontSize: "0.75rem", color: "#6b7280" }}>Instructeur référent</p>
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

        {activeTab === "quiz" && (
          <div style={{ width: "100%" }}>
            <h2 style={{ marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}><ClipboardList size={20}/> Mes quiz</h2>
            {selectedQuizId ? (
              <StudentQuiz quizId={selectedQuizId} onClose={() => setSelectedQuizId(null)} />
            ) : (
              <div className="items-grid">
                {quizList.length === 0 && !loading ? (
                  <p>Aucun quiz disponible pour le moment.</p>
                ) : (
                  quizList.map((q) => (
                    <div key={q.quizId} className="card" onClick={() => setSelectedQuizId(q.quizId)} style={{ cursor: "pointer", marginBottom: "10px" }}>
                      <h3 style={{ fontSize: "1rem", margin: 0 }}>{q.leconTitle}</h3>
                      <p style={{ fontSize: "0.85rem", color: "#6b7280", margin: "5px 0" }}>{q.coursTitle}</p>
                    </div>
                  ))
                )}
              </div>
            )}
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