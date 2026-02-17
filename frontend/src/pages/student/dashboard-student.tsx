import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Moon, Sun, LogOut, GraduationCap, BookOpen, Search, X, User as UserIcon, ClipboardList, BarChart2} from "lucide-react";
import type { User } from '../../types/user';
import type { Formation } from '../../types/formation';
import type { DashboardStudentProps as Props } from '../../types/dashboard';
import { Support } from '../Support';
import { API_BASE_URL } from '../../config';
import { ProfileModal } from '../../components/ProfileModal';
import StudentQuiz from '../../components/StudentQuiz';

// Styles
import "../../style/student/studentDashboard/studentDashboard.css"
import "../../style/student/studentDashboard/searchBarNFilters.css"
import '../../style/student/studentDashboard/catalogueCols.css'
import '../../style/student/studentDashboard/CoursFormationCards.css'
import '../../style/student/studentDashboard/modalInscription.css'
import '../../style/student/studentDashboard/quizCard.css'
import '../../style/student/studentDashboard/MenuBar.css'
import '../../style/student/StudentQuiz.css'

export function DashboardStudent({ user, onLogout }: Props) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("studentActiveTab") || "accueil";
  });
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved === "true";
  });
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : user;
  });
  const [selectedFilter, setSelectedFilter] = useState("formations");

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
  // for searching in cours / formations /quiz
  const [myItemsSearch, setMyItemsSearch] = useState("");
  const [myItemsFilter, setMyItemsFilter] = useState("all");
  const [quizSearch, setQuizSearch] = useState("");
  const [quizFilter, setQuizFilter] = useState("all");


  // Pagination individuelle pour Accueil / Cours / Formations
  const [formationsPage, setFormationsPage] = useState(1);
  const [coursPage, setCoursPage] = useState(1);
  const ITEMS_PER_PAGE = 8; // 2 colonnes x 4 lignes
  const [myItemsPage, setMyItemsPage] = useState(1);
  const MY_ITEMS_PER_PAGE = 5;

  // Quiz states
  const [quizList, setQuizList] = useState<{
    coursImageUrl: any;
    questions: any; quizId: string; leconTitle: string; coursTitle: string; coursId: string 
}[]>([]);
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const getToken = () => localStorage.getItem("token");

  // quiz search
  const filteredQuizzes = quizList.filter(q => {
    const query = quizSearch.toLowerCase().trim();
    if (!query) return true;

    const titleMatch = q.leconTitle.toLowerCase().includes(query);
    const courseMatch = q.coursTitle.toLowerCase().includes(query);

    switch (quizFilter) {
      case "title": return titleMatch;
      case "courses": return courseMatch;
      default: return titleMatch || courseMatch;
    }
  });


  const avatarSrc = currentUser?.avatarUrl
    ? `${API_BASE_URL}${currentUser.avatarUrl}`
    : "/assets/avatar-placeholder.png";

  //Cherche le prof dans toutes les structures possibles
  const getTeacherName = (item: any) => {

    const t = item?.teacher;
    
    if (t && t.firstName) {
      return `${t.firstName} ${t.lastName}`;
    }
    
  };

    const toggleDarkMode = () => {
      const next = !darkMode;
      setDarkMode(next);
      localStorage.setItem("darkMode", String(next));
      document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
    };

    // dark mode refresh fixer
    useEffect(() => {
      document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    }, [darkMode]);

    // tab refresh fixer
    useEffect(() => {
        localStorage.setItem("studentActiveTab", activeTab);
    }, [activeTab]);

    // search refresher 
    useEffect(() => {
      setMyItemsPage(1);
    }, [activeTab, myItemsSearch]);



    // Récupération des inscriptions (Mes Cours / Mes Formations)
    useEffect(() => {
      let mounted = true;
      setLoading(true);

      const fetchInscriptions = () => {
        const token = getToken();
        fetch(`${API_BASE_URL}/api/inscriptions`, {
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
          })
          .catch((err) => mounted && setErrorMessage(err.message))
          .finally(() => mounted && setLoading(false));
      };

      fetchInscriptions();
      const interval = setInterval(fetchInscriptions, 30000);

      return () => { mounted = false; clearInterval(interval); };
    }, [refreshTrigger]);

    // Récupération des quiz depuis les leçons des cours inscrits
      useEffect(() => {
        let mounted = true;
        setLoading(true);

        const fetchQuizzes = () => {
          const token = getToken();
          fetch(`${API_BASE_URL}/api/inscriptions`, {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(async (res) => {
              if (!res.ok) throw new Error("Erreur lors du chargement des quiz");
              return res.json();
            })
            .then((data) => {
              if (!mounted) return;

              const quizzes: {
                quizId: string;
                leconTitle: string;
                coursTitle: string;
                coursId: string;
                coursImageUrl: string | null;
                questions: any[];
              }[] = [];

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
                        coursImageUrl: cours.ImageUrl || null,
                        questions: lecon.questions || [],
                      });
                    }
                  });
                });

              setQuizList(quizzes);
            })
            .catch((err) => mounted && setErrorMessage(err.message))
            .finally(() => mounted && setLoading(false));
        };

        fetchQuizzes();
        const interval = setInterval(fetchQuizzes, 30000);

        return () => { mounted = false; clearInterval(interval); };
      }, [refreshTrigger]);



  // Récupération du catalogue (Accueil)
  useEffect(() => {
    if (activeTab !== "accueil") return;
    const token = getToken();
    fetch(`${API_BASE_URL}/api/inscriptions/catalogue`, {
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
      const res = await fetch(`${API_BASE_URL}/api/inscriptions/${type}`, {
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


  // filtering searching bar cours/formation
  const sourceItems = activeTab === "cours" ? courses : formations;

  const filteredMyItems = sourceItems.filter(item => {
    const q = myItemsSearch.toLowerCase().trim();
    if (!q) return true;

    const titleMatch = (item.title || "").toLowerCase().includes(q);
    const teacherMatch = (item.teacherName || getTeacherName(item) || "").toLowerCase().includes(q);

    if (activeTab === "formation") {
      // Only search by title + teacher for formations
      switch (myItemsFilter) {
        case "title": return titleMatch;
        case "teachers": return teacherMatch;
        default: return titleMatch || teacherMatch;
      }
    }

    // Cours → full search
    const categoryMatch = (item.categorieName || item.categorie?.name || "").toLowerCase().includes(q);
    const descMatch = (item.description || "").toLowerCase().includes(q);

    switch (myItemsFilter) {
      case "title": return titleMatch;
      case "teachers": return teacherMatch;
      case "categories": return categoryMatch;
      default: return titleMatch || teacherMatch || categoryMatch || descMatch;
    }
  });

  // quiz searcher
  // In your component
  const filteredQuizList = quizList.filter(q => {
    const query = quizSearch.toLowerCase().trim();
    if (!query) return true;

    switch (quizFilter) {
      case "title":
        return q.leconTitle.toLowerCase().includes(query);
      case "courses":
        return q.coursTitle.toLowerCase().includes(query);
      default:
        return q.leconTitle.toLowerCase().includes(query) || q.coursTitle.toLowerCase().includes(query);
    }
  });



  return (
<div className="dashboard-container-student">
  <header className="dashboard-header-student">
    <div className="header-inner-student">
      <div className="logo-group-student">
        <img src="/assets/logo.png" alt="Logo" className="logo-img-student" />
        <span className="logo-text-student">
          <span className="text-white-student">apprentis</span>
          <span className="text-green-student">Sage</span>
        </span>
      </div>

      <div className="header-actions-student">
        <button onClick={toggleDarkMode} className="btn-student theme-toggle-btn">
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className="profile-wrapper-student">
          <button className="btn profile-btn-student" onClick={() => setShowProfileMenu(!showProfileMenu)}>
            <img src={avatarSrc} alt="Avatar" className="avatar-student" />
            {currentUser.firstName}
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown-student">
              <button onClick={() => { setShowProfileModal(true); setShowProfileMenu(false); }}>
                <UserIcon size={14}/> Mon profil
              </button>
              <button className="logout-btn-student" onClick={onLogout}>
                <LogOut size={14}/> Déconnexion
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  </header>

  <nav className="secondary-nav-student">
    <div className="nav-container-student">
      <div className="nav-tabs-student">
        {["Accueil", "Cours", "Formation", "Quiz", "Support"].map((tab) => (
            <button
              key={tab}
              className={`nav-tab-item-student ${activeTab === tab.toLowerCase() ? "active-student" : ""}`}
              onClick={() => setActiveTab(tab.toLowerCase())}
            >
              {tab}
            </button>
          ))}

      </div>
    </div>
  </nav>

  <main className="dashboard-man-student">
    {activeTab === "accueil" && (
      <div className="accueil-container-student">
          {/* Welcome message */}
          <div className="welcome-message-student">
            <h2>Bienvenue, {currentUser.firstName} 👋</h2>
            <p>Découvrez vos formations et cours disponibles ci-dessous.</p>
          </div>
        <div className="search-section-wrapper-student">
          <div className="search-section-student">
            <div className="search-bar-container-student">
              <Search className="search-icon-student" size={18} />
              <input
                type="text"
                placeholder="Rechercher dans le catalogue..."
                value={catalogueSearch}
                onChange={(e) => setCatalogueSearch(e.target.value)}
                className="search-input-student"
              />

              <div className="search-filters-dropdown-student">
                <select
                aria-label="select-flter"
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                >
                  <option value="all">Tous</option>
                  <option value="formations">Formations</option>
                  <option value="courses">Cours</option>
                  <option value="categories">Catégories</option>
                  <option value="teachers">Enseignants</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="catalogue-columns-student">
          <div className="catalogue-col-student">
            <h2 className="catalogue-title-student"><GraduationCap size={20}/> Formations disponibles</h2>
            <div className="catalogue-grid-student">
              {filteredFormations
                .slice((formationsPage-1)*ITEMS_PER_PAGE, formationsPage*ITEMS_PER_PAGE)
                .map(f => (
                  <div key={f.id} className="card catalogue-card-student" onClick={() => setSelectedItem({ type: 'formation', item: f })}>
                    <div className="card-image-student">
                      {f.ImageUrl ? (
                        <img src={`${API_BASE_URL}${f.ImageUrl}`} alt={f.title} />
                      ) : (
                        <div className="card-icon-student"><GraduationCap size={36} /></div>
                      )}
                    </div>
                    <div className="card-body-student">
                      <div className="card-header-student">
                        <h3>{f.title}</h3>
                        <span className="badge-student">{f.inheritedCategories?.[0]?.name || 'Général'}</span>
                      </div>
                      <p className="card-teacher-student">👨‍🏫 {getTeacherName(f)}</p>
                      <div className="card-stats-student">
                        <span>📚 {f.cours?.length || 0} Cours</span>
                        <span>📖 {f.cours?.reduce((s: any,c: { lecons: string | any[]; })=>s+(c.lecons?.length||0),0) || 0} Leçons</span>
                        <span>📝 {f.cours?.reduce((s: any,c: { lecons: { filter: (arg0: (l: any) => any) => { (): any; new(): any; length: any; }; }; })=>s+(c.lecons?.filter(l=>l.quizId).length||0),0) || 0} Quiz</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="pagination-student">
              <button className="page-arrow-student" onClick={() => setFormationsPage(p => Math.max(1, p - 1))} disabled={formationsPage === 1}>◀</button>
              <span>Page {formationsPage} / {Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE))}</span>
              <button className="page-arrow-student" onClick={() => setFormationsPage(p => Math.min(Math.max(1, Math.ceil(filteredFormations.length / ITEMS_PER_PAGE)), p + 1))}>▶</button>
            </div>
          </div>

          <div className="catalogue-col-student">
            <h2 className="catalogue-title-student"><BookOpen size={20}/> Cours individuels</h2>
            <div className="catalogue-grid-student">
              {filteredCours
                .slice((coursPage-1)*ITEMS_PER_PAGE, coursPage*ITEMS_PER_PAGE)
                .map(c => (
                  <div key={c.id} className="card catalogue-card-student" onClick={() => setSelectedItem({ type: 'cours', item: c })}>
                    <div className="card-image-student">
                      {c.ImageUrl ? (
                        <img src={`${API_BASE_URL}${c.ImageUrl}`} alt={c.title} />
                      ) : (
                        <div className="card-icon-student"><BookOpen size={36} /></div>
                      )}
                    </div>
                    <div className="card-body-student">
                      <div className="card-header-student">
                        <h3>{c.title}</h3>
                        {c.categorie?.name && <span className="badge-student">{c.categorie.name}</span>}
                      </div>
                      <p className="card-teacher-student">👨‍🏫 {getTeacherName(c)}</p>
                      <div className="card-stats-student">
                        <span>📖 {c.lecons?.length || 0} Leçons</span>
                        <span>📝 {c.lecons?.filter((l: { quizId: any; })=>l.quizId).length || 0} Quiz</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="pagination-student">
              <button className="page-arrow-student" onClick={() => setCoursPage(p => Math.max(1, p - 1))} disabled={coursPage === 1}>◀</button>
              <span>Page {coursPage} / {Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE))}</span>
              <button className="page-arrow-student" onClick={() => setCoursPage(p => Math.min(Math.max(1, Math.ceil(filteredCours.length / ITEMS_PER_PAGE)), p + 1))}>▶</button>
            </div>
          </div>
        </div>
      </div>
    )}

    {(activeTab === "cours" || activeTab === "formation") && (
      <div className="my-items-student">
        <h2>{activeTab === "cours" ? "Mes Cours Inscrits" : "Mes Formations Suivies"}</h2>
        <div className="search-section-wrapper-student">
            <div className="search-section-student">
              <div className="search-bar-container-student">
                <Search className="search-icon-student" size={18} />
                <input
                  type="text"
                  placeholder={`Rechercher dans mes ${activeTab === "cours" ? "cours" : "formations"}...`}
                  value={myItemsSearch}
                  onChange={(e) => setMyItemsSearch(e.target.value)}
                  className="search-input-student"
                />

                <div className="search-filters-dropdown-student">
                  <select
                  aria-label="select-flter"
                    value={myItemsFilter}
                    onChange={(e) => setMyItemsFilter(e.target.value)}
                  >
                    <option value="all">Tous</option>
                    <option value="title">Titre</option>
                    <option value="categories">Catégories</option>
                    <option value="teachers">Enseignants</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

        <div className="items-grid-student">
          {filteredMyItems
          .slice((myItemsPage - 1) * MY_ITEMS_PER_PAGE, myItemsPage * MY_ITEMS_PER_PAGE)
          .map(item => (
            <div key={item.id} className="card my-card-student" onClick={() => navigate(`/dashboard/${activeTab}/${item.id}`)}>
              <div className="card-image-student">
                {item.ImageUrl ? (
                  <img src={`${API_BASE_URL}${item.ImageUrl}`} alt={item.title} />
                ) : (
                  <div className="card-icon-student">
                    {activeTab === "cours" ? <BookOpen size={36}/> : <GraduationCap size={36} />}
                  </div>
                )}
              </div>
              <div className="card-body-student">
                <div className="card-header-student">
                  <h3>{item.title}</h3>
                  {item.categorieName && <span className="badge-student">{item.categorieName}</span>}
                </div>
                <p className="my-teacher-student">👨‍🏫 {item.teacherName || getTeacherName(item)}</p>
                <p className="my-desc-student">{item.description ? `${item.description.slice(0,100)}...` : "Aucune description disponible."}</p>
              </div>
            </div>
          ))}

        </div>
            <div className="pagination-student">
              <button className="page-arrow-student" onClick={() => setMyItemsPage(p => Math.max(1, p - 1))} disabled={myItemsPage === 1}>
                ◀
              </button>
              <span>
                Page {myItemsPage} / {Math.max(1, Math.ceil(filteredMyItems.length / MY_ITEMS_PER_PAGE))}
              </span>
              <button className="page-arrow-student" onClick={() => setMyItemsPage(p => Math.min(Math.ceil(filteredMyItems.length / MY_ITEMS_PER_PAGE), p + 1))}>
                ▶
              </button>
            </div>
      </div>
    )}

          {activeTab === "support" && (
              <Support user={user} onBack={() => setActiveTab("accueil")} />
            )}
  </main>

  {selectedItem && (
    <div className="modal-overlay-student">
      <div className="modal-content-student">

        <div className="modal-top-bar-student">
          <div className="modal-teacher-top-student">
            <div className="teacher-avatar-student">
              <img
                src={selectedItem.item.teacher?.avatarUrl ? `${API_BASE_URL}${selectedItem.item.teacher.avatarUrl}` : "/assets/avatar-placeholder.png"}
                alt={getTeacherName(selectedItem.item)}
              />
            </div>
            <div className="teacher-info-student">
              <p className="teacher-name-student">{getTeacherName(selectedItem.item)}</p>
              <p className="teacher-sub-student">Instructeur référent</p>
            </div>
          </div>
          <div className="modal-close-btn-student">
            <X onClick={() => setSelectedItem(null)} />
          </div>
        </div>

        <div className="modal-center-image-student">
          <img
            src={selectedItem.item.ImageUrl ? `${API_BASE_URL}${selectedItem.item.ImageUrl}` : "/assets/course-placeholder.png"}
            alt={selectedItem.item.title}
          />
        </div>

        <div className="modal-title-category-student">
          <h2 className="item-title-student">{selectedItem.item.title}</h2>
          {selectedItem.item.categorieName && <span className="item-category-student">{selectedItem.item.categorieName}</span>}
        </div>

        <p className="modal-desc-student">
          {selectedItem.item.description || "Découvrez le contenu de cette ressource pédagogique."}
        </p>

        <button
          className="btn-primary-student"
          onClick={() => handleInscription(selectedItem.type, selectedItem.item.id)}
          disabled={inscriptionLoading}
        >
          {inscriptionLoading ? "Inscription en cours..." : "Confirmer mon inscription"}
        </button>
      </div>
    </div>
  )}

      {activeTab === "quiz" && (
        <div className="quiz-section-student">
          
          <h2 className="quiz-title-student">
            <ClipboardList size={20} /> Mes quiz
          </h2>
          {/* Search bar - reuses existing CSS */}
          <div className="search-section-wrapper-student">
            <div className="search-section-student">
              <div className="search-bar-container-student">
                <Search className="search-icon-student" size={18} />
                <input
                  type="text"
                  placeholder="Rechercher dans mes quiz..."
                  value={quizSearch}
                  onChange={(e) => setQuizSearch(e.target.value)}
                  className="search-input-student"
                />

                <div className="search-filters-dropdown-student">
                  <select
                    value={quizFilter}
                    onChange={(e) => setQuizFilter(e.target.value)}
                  >
                    <option value="all">Tous</option>
                    <option value="title">Titre de la leçon</option>
                    <option value="courses">Cours</option>
                  </select>
                </div>
              </div>
            </div>
          </div>



          {selectedQuizId ? (
            <StudentQuiz quizId={selectedQuizId} onClose={() => setSelectedQuizId(null)} />
          ) : (
            <div className="quiz-grid-container">
              {quizList.length === 0 && !loading ? (
                <p className="empty-text-student">Aucun quiz disponible pour le moment.</p>
              ) : (
                filteredQuizList.map(q => (
                  <div
                    key={q.quizId}
                    className={`card quiz-card-student quiz-card-${q.quizId} ${selectedQuizId === q.quizId ? "quiz-selected-student" : ""}`}
                    onClick={() => setSelectedQuizId(q.quizId)}
                  >
                    <div className="quiz-card-content">

                      {/* Text on the left */}
                      <div className="quiz-card-text">
                        <h3 className="quiz-lecon-title">{q.leconTitle}</h3>
                        <p className="quiz-cours-title">
                          <BookOpen size={18} color="green" /> {q.coursTitle}
                        </p>
                        <p className="quiz-questions-count">
                          <BarChart2 size={18} color="green" /> {q.questions.length} question{q.questions.length !== 1 ? "s" : ""}
                        </p>
                      </div>

                      {/* Image on the right */}
                      <div className="quiz-course-image">
                        <img
                          src={q.coursImageUrl ? `${API_BASE_URL}${q.coursImageUrl}` : "/assets/course-placeholder.png"}
                          alt={q.coursTitle}
                        />
                      </div>

                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

  
      {showProfileModal && (
        <ProfileModal 
          user={currentUser} 
          onClose={() => setShowProfileModal(false)} 
          onUpdate={(updated) => { localStorage.setItem("user", JSON.stringify(updated)); setCurrentUser(updated); }} 
        />
      )}
    {errorMessage && (
      <div className="toast-error-student" style={{ position: "fixed", bottom: "20px", right: "20px", background: errorMessage.includes("réussie") ? "#059669" : "#ef4444", color: "white", padding: "10px 20px", borderRadius: "8px", zIndex: 3000 }}>
        {errorMessage}
      </div>
    )}
  </div>
  );
}