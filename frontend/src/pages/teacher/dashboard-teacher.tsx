import { useState, useEffect, useRef } from 'react';
import { Globe, Mail, Search, ChevronRight, Layout, PlusCircle, Moon, Sun, ChevronLeft, LogOut, User as UserIcon, Settings, LineChart} from 'lucide-react';


// Types
import type { User } from '../../types/user';
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';

// Composants & Modals
import { CoursesPage } from './CoursesPage';
import { QuizPage } from './QuizPage';
import { FormationPage } from './FormationPage';
import { CreateFormationModal } from '../../components/CreateFormationModal';
import { CreateCoursModal } from '../../components/CreateCoursModal';
import { CreateQuizModal } from '../../components/CreateQuizModal';
import { Support } from '../Support';
import { ProfileModal } from '../../components/ProfileModal';

// Services
import { getAllFormations, getAllCategories,getAllCours } from '../../services/api';

// Styles
import '../../style/teacher/DashboardTecher.css'; 
import '../../style/teacher/QuizPage.css';
import { API_BASE_URL } from '../../config';

interface Props {
  user: User;
  onLogout: () => void;
}

export function DashboardTeacher({ user, onLogout }: Props) {
  // --- ÉTATS PRINCIPAUX ---
  const [activeTab, setActiveTab] = useState(() => {
  return localStorage.getItem('teacherActiveTab') || 'accueil';
  });
  const [formations, setFormations] = useState<Formation[]>([]);
  const [cours, setCours] = useState<Cours[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // --- ÉTATS UI ---
  const [isFormationModalOpen, setIsFormationModalOpen] = useState(false);
  const [isCoursModalOpen, setIsCoursModalOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('tous'); 
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('theme') === 'dark';
});
  const menuRef = useRef<HTMLDivElement>(null);

  // Implementation de modal de profil
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currentUser, setCurrentUser] = useState<User>(() => {
      const storedUser = localStorage.getItem("user");
      return storedUser ? JSON.parse(storedUser) : user;
    });
  
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);
  
  const avatarSrc = currentUser?.avatarUrl
      ? `http://localhost:3000${currentUser.avatarUrl}`
      : "/assets/avatar-placeholder.png"; // frontend placeholder
  

  // NOUVEAU : État pour mémoriser les filtres de QuizPage
  const [quizContext, setQuizContext] = useState({ formationId: '', coursId: '' });
  
  // --- PAGINATION ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  // --- INITIALISATION ---
  const fetchData = async () => {
    try {
      setLoading(true);
      const [formationsData, categoriesData, coursData] = await Promise.all([
        getAllFormations(),
        getAllCategories(),
        getAllCours()
      ]);

      setFormations(formationsData);
      setCategories(categoriesData);

      // FORCE le format tableau
      // Si coursData est l'objet { cours: [], message: "" }, on prend coursData.cours
      const validatedCours = Array.isArray(coursData) 
        ? coursData 
        : (coursData as any).cours || [];

      setCours(validatedCours);
      
      console.log("Cours validés pour la modale:", validatedCours);
    } catch (error) {
      console.error("Erreur chargement:", error);
      setErrorMessage("Une erreur s'est produite lors du chargement des données.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem('teacherActiveTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
  if (darkMode) {
    document.documentElement.setAttribute("data-theme", "dark");
    localStorage.setItem('theme', 'dark');
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    localStorage.setItem('theme', 'light');
  }
}, [darkMode]);


  // Fermer le menu au clic extérieur
  useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- LOGIQUE DE FILTRAGE GLOBALE ---

  const searchLower = searchQuery.toLowerCase();

  // Filtrage des Formations
  const filteredFormations = formations.filter(f => {
    // On vérifie si on doit afficher les formations
    const isCorrectType = searchType === 'tous' || searchType === 'formations';
    if (!isCorrectType) return false;

    const matchesSearch = f.title.toLowerCase().includes(searchLower) || 
                          (f.description && f.description.toLowerCase().includes(searchLower));
    const matchesCategory = !selectedCategory || f.inheritedCategories?.some(c => String(c.id) === String(selectedCategory));
    
    return matchesSearch && matchesCategory;
  });

  // Filtrage des Cours
  const filteredCours = cours.filter(c => {
    // On vérifie si on doit afficher les cours
    const isCorrectType = searchType === 'tous' || searchType === 'cours';
    if (!isCorrectType) return false;

    const matchesSearch = c.title.toLowerCase().includes(searchLower) || 
                          (c.description && c.description.toLowerCase().includes(searchLower));
    
    // Note: On peut garder le filtre catégorie si le cours est lié à une formation de cette catégorie
    const parentFormation = formations.find(f => f.id === c.formationId);
    const matchesCategory = !selectedCategory || parentFormation?.inheritedCategories?.some(cat => String(cat.id) === String(selectedCategory));

    return matchesSearch && matchesCategory;
  });
  // --- PAGINATION SUR LES RÉSULTATS FILTRÉS ---
  const currentFormations = filteredFormations.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const currentCours = filteredCours.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Calcul du total de pages basé sur le plus grand set de résultats filtrés
  const totalPages = Math.max(
    Math.ceil(filteredFormations.length / itemsPerPage),
    Math.ceil(filteredCours.length / itemsPerPage)
  ) || 1;

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };


  return (
    <div className="dashboard-teacher-container">
      
      {/* 1. HEADER PRINCIPAL */}
      <header className="main-header">
        <div className="header-content">
          <div className="logo-group">
            <img src="/assets/logo.png" alt="Logo" className="logo-img" />
            <span className="logo-text">
              <span className="text-white">apprentis</span>
              <span className="text-green">Sage</span>
            </span>
          </div>

          <div className="header-actions">
            <button type='button' onClick={toggleDarkMode} className="icon-btn">
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {/* MENU PROFIL DYNAMIQUE */}
            <div className="profile-menu-container" ref={menuRef}>
              <button type='button' title='profile badge' className="profile-badge" onClick={() => setShowProfileMenu(!showProfileMenu)}>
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
                {currentUser?.firstName}
              </button>
              
              {/* Dropdown Menu */}
              {showProfileMenu && (
                <div className="profile-dropdown-menu">
                  <div className="dropdown-header">
                    <span className="dropdown-user-name">{currentUser?.firstName} {currentUser?.lastName}</span>
                    <span className="dropdown-user-email">{currentUser?.email}</span>
                  </div>
                  <button
                    type='button' title='dropdown' className="dropdown-item" onClick={() => {
                      setShowProfileModal(true);  // open modal
                      setShowProfileMenu(false);  // close dropdown
                    }}>
                    <UserIcon size={16} /> Mon profil
                  </button>
                  <button type='button' title='dropdown' className="dropdown-item logout" onClick={onLogout}>
                    <LogOut size={16} /> Quitter
                  </button>
                </div>
              )}
            </div>
                {/* Profile Modal */}
                {showProfileModal && (
                      <ProfileModal user={currentUser} 
                        onClose={() => setShowProfileModal(false)}
                        onUpdate={(updatedUser) => setCurrentUser(updatedUser)}
                      />
                    )}
          </div>
        </div>
      </header>

      {/* 2. NAVIGATION */}
      <nav className="secondary-nav">
        <div className="nav-container">
          <div className="nav-tabs">
            {['Accueil', 'Cours', 'Formation', 'Quiz', 'Support'].map((tab) => (
              <button
                type='button'
                key={tab}
                className={`nav-tab-item ${activeTab === tab.toLowerCase() ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.toLowerCase())}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* 3. CONTENU */}
      <main className="dashboardTeacher-main">
        {loading ? (
          <div className="loading-state"><div className="spinner"></div></div>
        ) : (
          <>
            {activeTab === 'accueil' && (
              <section className="fade-in">
                {/* TOOLBAR EXISTANTE */}
                <div className="toolbar">
                  <div className="action-group">
                    <button type='button' className="btn-add-course" onClick={() => setIsCoursModalOpen(true)}>
                      Nouveau cours <PlusCircle size={16} />
                    </button>
                    <button type="button" className="btn-add-formation" onClick={() => setIsFormationModalOpen(true)}>
                      Créer une formation <PlusCircle size={16} />
                    </button>
                  </div>
                  <div className="search-group">
                    <div className="search-bar-wrapper">
                      <Search className="search-icon" size={18} />
                      <input 
                        type="text" 
                        placeholder="Rechercher dans le catalogue..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-field-modern"
                      />
                      <select 
                        className="search-type-select"
                        aria-label='search-type'
                        value={searchType}
                        onChange={(e) => setSearchType(e.target.value)}
                      >
                        <option value="tous">Tous</option>
                        <option value="formations">Formations</option>
                        <option value="cours">Cours</option>
                        <option value="categories">Catégories</option>
                      </select>
                    </div>
                  </div>         
                </div>


                {/* SECTION FORMATIONS */}
                <div className="section-group">
                  <h2 className="section-title">
                    Mes Formations {searchQuery && `(${filteredFormations.length})`}
                  </h2>
                  <div className="formations-grid">
                  {currentFormations.map((formation) => (
                    <article key={formation.id} className="formation-card">
                      <div className="card-media">
                          {formation.ImageUrl ? (
                            <img 
                              src={`${API_BASE_URL}${formation.ImageUrl}`} 
                              alt={formation.title} 
                              className="formation-cover"
                            />
                          ) : (
                            <Layout size={40} color="#00657C" />
                          )}
                        </div>
                        <div className="card-body">
                          <span className="card-tag">{formation.inheritedCategories?.[0]?.name || 'Général'}</span>
                          <h3 className="card-title">{formation.title}</h3>
                          <p className="card-desc">{formation.description}</p>
                          <div className="card-footer">
                            <button type='button' title='view' className="btn-view" onClick={() => setActiveTab('formation')}>Consulter</button>
                          </div>
                        </div>


                      </article>
                    ))}
                    {currentFormations.length === 0 && <p className="empty-msg">Aucune formation trouvée.</p>}
                  </div>
                </div>

                {/* SECTION COURS */}
                <div className="section-group">
                  <h2 className="section-title">
                    Mes Cours {searchQuery && `(${filteredCours.length})`}
                  </h2>
                  <div className="formations-grid">
                    {currentCours.map((item) => (
                        <article key={item.id} className="formation-card course-card">
                          <div className="card-media">
                            {item.ImageUrl ? (
                              <img 
                                src={`${API_BASE_URL}${item.ImageUrl}`} 
                                alt={item.title} 
                                className="formation-cover"
                              />
                            ) : (
                              <Globe size={40} color="#0ea5e9" />
                            )}
                          </div>
                          <div className="card-body">
                            <span className="card-tag course-tag">Cours</span>
                            <h3 className="card-title">{item.title}</h3>
                            <p className="card-desc">{item.description || "Pas de description"}</p>
                            <div className="card-footer">
                              <button type='button' title='view' className="btn-view" onClick={() => setActiveTab('cours')}>Consulter</button>
                            </div>
                          </div>
                        </article>
                    ))}
                    {currentCours.length === 0 && <p className="empty-msg">Aucun cours disponible.</p>}
                  </div>
                </div>

                {/* --- PAGINATION UNIQUE POUR TOUTE LA PAGE --- */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button 
                      type='button' 
                      title='pagination'
                      disabled={currentPage === 1} 
                      onClick={() => setCurrentPage(p => p - 1)} 
                      className="page-arrow"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    
                    <div className="page-numbers">
                      {Array.from({ length: totalPages }, (_, i) => (
                        <span 
                          key={i} 
                          className={`page-num ${currentPage === i + 1 ? 'active' : ''}`} 
                          onClick={() => setCurrentPage(i + 1)}
                        >
                          {i + 1}
                        </span>
                      ))}
                    </div>

                    <button 
                      type='button' 
                      title='pagination'
                      disabled={currentPage === totalPages} 
                      onClick={() => setCurrentPage(p => p + 1)} 
                      className="page-arrow"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                )}
              </section>
            )}
            
            {activeTab === 'cours' && (
              <CoursesPage onAddQuiz={() => {
                setQuizContext({ formationId: '', coursId: '' }); // Reset si vient d'ailleurs
                setActiveTab('quiz');
                setIsQuizModalOpen(true);
              }} /> 
            )}

            {activeTab === 'quiz' && (
              <QuizPage 
                coursList={cours}
                onOpenCreateModal={(fId, cId) => {
                  setQuizContext({ formationId: fId || '', coursId: cId || '' });
                  setIsQuizModalOpen(true);
                }} 
              />
            )}
            
            {activeTab === 'formation' && (
              <FormationPage 
              />
            )}
            {activeTab === 'support' && <Support user={user} onBack={() => setActiveTab('accueil')} />}
          </>
        )}
      </main>

      {/* 4. MODALS */}
      {isFormationModalOpen && (
      <CreateFormationModal 
        isOpen={isFormationModalOpen}
        coursList={cours} 
        onClose={() => setIsFormationModalOpen(false)} 
        onSuccess={() => { setIsFormationModalOpen(false); fetchData(); }}
      />
      )}
      {isCoursModalOpen && (
        <CreateCoursModal 
          formations={formations}
          onClose={() => setIsCoursModalOpen(false)} 
          onSuccess={() => { setIsCoursModalOpen(false); fetchData(); }}
        />
      )}
      {isQuizModalOpen && (
        <CreateQuizModal 
          coursList={cours}
          // On passe les IDs récupérés depuis QuizPage
          selectedFormationId={quizContext.formationId}
          selectedCoursId={quizContext.coursId}
          onClose={() => setIsQuizModalOpen(false)}
          onSuccess={() => {
            setIsQuizModalOpen(false);
            fetchData();
          }}
        />
      )}
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
    </div>
  );
}