import { useState, useEffect } from 'react';
import { Globe, Mail, Search, ChevronRight, Layout, LineChart, PlusCircle, ChevronLeft } from 'lucide-react';
import type { User } from '../../types/user';
import type { Formation } from '../../types/formation';
import { CreateFormationModal } from '../../components/CreateFormationModal';
import { CreateCoursModal } from '../../components/CreateCoursModal';
import { getAllFormations, getAllCategories } from '../../services/api';
import { Link } from 'react-router-dom';
import '../../style/DashboardTeacher.css'; 

interface Props {
  user: User;
  onLogout: () => void;
}

export function DashboardTeacher({ user, onLogout }: Props) {
  const [activeTab, setActiveTab] = useState('accueil');
  const [formations, setFormations] = useState<Formation[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isFormationModalOpen, setIsFormationModalOpen] = useState(false);
  const [isCoursModalOpen, setIsCoursModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);

  // --- LOGIQUE DE PAGINATION ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const fetchData = async () => {
    try {
      setLoading(true);
      const [formationsData, categoriesData] = await Promise.all([
        getAllFormations(),
        getAllCategories()
      ]);
      setFormations(formationsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filtrage des données
  const filteredFormations = formations.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase());
    if (!selectedCategory) return matchesSearch;
    const matchesCategory = f.inheritedCategories?.some(
      (cat) => String(cat.id) === String(selectedCategory)
    );
    return matchesSearch && matchesCategory;
  });

  // Calculs essentiels pour l'affichage
  const totalPages = Math.ceil(filteredFormations.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredFormations.slice(indexOfFirstItem, indexOfLastItem);

  // Reset la page à 1 si on change de filtre
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  return (
    <div className="dashboard-teacher-container">
      {/* HEADER PRINCIPAL */}
      <header className="main-header">
        <div className="header-content">
          <div className="logo-group">
            <img src="/assets/logo.jpg" alt="Logo" className="logo-img" />
            <span className="logo-text">
              <span className="text-white">apprentis</span>
              <span className="text-green">Sage</span>
            </span>
          </div>
          <div className="header-actions">
            <button type="button" className="icon-btn" title="Change la lanugue"><Globe size={20} /></button>
            <button type="button" className="icon-btn" title="Voir les message"><Mail size={20} /></button>
            <Link to="/profile" className="profile-link">
              <div className="profile-badge">
                <span className="user-icon">👤</span> {user.firstName}
              </div>
            </Link>
            <button onClick={onLogout} className="logout-btn">Quitter</button>
          </div>
        </div>
      </header>

      {/* TABS NAVIGATION */}
      <nav className="secondary-nav">
        <div className="nav-container">
          <div className="nav-tabs">
            {['Accueil', 'Cours', 'Formation', 'Quiz', 'Support'].map((tab) => (
              <button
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

      <main className="dashboard-main">
        {/* TOOLBAR */}
        <div className="toolbar">
          <div className="action-group">
            <button className="btn-add-course" onClick={() => setIsCoursModalOpen(true)}>
              Nouveau cours <PlusCircle size={16} />
            </button>
            <button className="btn-add-formation" onClick={() => setIsFormationModalOpen(true)}>
              Créer une formation <PlusCircle size={16} />
            </button>
          </div>
          
          <div className="search-group">
            <div className="search-input-wrapper">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                placeholder="'Ma formation..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-field"
              />
            </div>
            <div className="filter-wrapper">
              <select 
                className="category-select"
                aria-label='filter'
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Filtrer par...</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn-progression-icon" title="Voir la progression"><LineChart size={24} /></button>
          </div>
        </div>

        {/* AFFICHAGE DES CARTES */}
        {loading ? (
          <div className="loading-state">Chargement des données...</div>
        ) : (
          <>
            <div className="formations-grid">
              {currentItems.map((formation) => (
                <article key={formation.id} className="formation-card">
                  <div className="card-media">
                    <Layout size={40} color="#00657C" />
                  </div>
                  <div className="card-body">
                    <span className="card-tag">
                      {formation.inheritedCategories?.[0]?.name || 'Général'}
                    </span>
                    <h3 className="card-title">{formation.title}</h3>
                    <p className="card-desc">{formation.description || 'Pas de description.'}</p>
                    <div className="card-footer">
                      <button className="btn-view" title="Gérer cette formation">Gérer</button>
                      <button className="btn-link" title="Accéder au lien">Lien <ChevronRight size={14} /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* PAGINATION */}
            <div className="pagination">
              <button 
                className="page-arrow" 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                title="Page précédente"
              >
                <ChevronLeft size={20} />
              </button>
              
              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                  <span 
                    key={num} 
                    className={`page-num ${currentPage === num ? 'active' : ''}`}
                    onClick={() => setCurrentPage(num)}
                  >
                    {num}
                  </span>
                ))}
              </div>

              <button 
                className="page-arrow" 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                title="Page suivante"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </>
        )}
      </main>

      {/* MODALS */}
      {isFormationModalOpen && (
        <CreateFormationModal 
          isOpen={isFormationModalOpen}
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
    </div>
  );
}