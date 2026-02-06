import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, Search, Layers, Edit2, Save, X, 
  Trash2, CheckSquare, Square, ChevronRight, Users 
} from 'lucide-react';

// Services
import { 
  getAllFormations, 
  updateFormation, 
  deleteFormation, 
  getAllCours, 
  updateCours 
} from '../../services/api';

// Types
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';

// Style
import "../../style/FormationPage.css";

export function FormationPage() {
  // --- ÉTATS ---
  const [formations, setFormations] = useState<Formation[]>([]);
  const [allCours, setAllCours] = useState<Cours[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');

  // États d'édition
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ title: '', description: '' });
  const [selectedCoursIds, setSelectedCoursIds] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // --- CHARGEMENT DES DONNÉES ---
  const loadData = async () => {
    try {
      setLoading(true);
      const [fData, cData] = await Promise.all([
        getAllFormations(),
        getAllCours()
      ]);
      setFormations(fData);
      setAllCours(cData);
    } catch (error) {
      console.error("Erreur de chargement:", error);
      setErrorMessage("Une erreur s'est produite lors du chargement des données.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- ACTIONS ---
  const handleStartEdit = (f: Formation) => {
    setEditingId(f.id);
    setEditForm({ title: f.title, description: f.description || '' });
    setSelectedCoursIds(f.cours?.map(c => c.id) || []);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setSelectedCoursIds([]);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer cette formation ? Les cours resteront disponibles mais ne seront plus liés.")) return;
    try {
      await deleteFormation(id);
      await loadData();
    } catch (err) {
      setErrorMessage("Erreur lors de la suppression");
    }
  };

  const handleSave = async (id: string) => {
    try {
      setLoading(true);
      
      // 1. Mise à jour des infos de base
      await updateFormation(id, editForm);

      // 2. Synchronisation des cours rattachés
      const currentFormation = formations.find(f => f.id === id);
      const originalIds = currentFormation?.cours?.map(c => c.id) || [];

      const toAdd = selectedCoursIds.filter(cid => !originalIds.includes(cid));
      const toRemove = originalIds.filter(cid => !selectedCoursIds.includes(cid));

      await Promise.all([
        ...toAdd.map(cid => updateCours(cid, { formationId: id })),
        ...toRemove.map(cid => updateCours(cid, { formationId: null }))
      ]);

      setEditingId(null);
      await loadData();
    } catch (error) {
      setErrorMessage("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const toggleCourse = (id: string) => {
    setSelectedCoursIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Génération dynamique des catégories pour le filtre
  const categories = [
    'Toutes', 
    ...Array.from(new Set(
      formations.flatMap(f => f.inheritedCategories?.map(cat => cat.name) || [])
    ))
  ];

  // --- FILTRAGE ---
  const filteredFormations = formations.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'Toutes' || 
      f.inheritedCategories?.some(cat => cat.name === selectedCategory);
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="formation-page-container fade-in">
      {/* TOOLBAR RECHERCHE & FILTRE */}
      <div className="toolbar">
        <div className="search-input-wrapper" style={{ flex: 1 }}>
          <Search className="search-icon" size={18} />
          <input 
            type="text" 
            placeholder="Rechercher une formation..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-field"
          />
        </div>

        <div className="category-filter-wrapper">
          <Layers size={18} className="filter-icon" />
          <select 
            className="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="results-count">
        <strong>{filteredFormations.length}</strong> formation(s) trouvée(s)
      </div>

      {loading && !editingId ? (
        <div className="loading-state"><div className="spinner"></div></div>
      ) : (
        <div className="formations-list-detailed">
          {filteredFormations.map((f) => {
            const isEditing = editingId === f.id;

            // Calcul du total des étudiants inscrits à la formation via ses cours
            const totalStudents = f.cours?.reduce((acc, currentCours) => {
              currentCours.inscriptions?.forEach(ins => {
                acc.add(ins.userId); // On ajoute l'ID de l'utilisateur dans un Set
              });
              return acc;
            }, new Set<string>()).size || 0;

            return (
              <article key={f.id} className={`formation-detailed-card ${isEditing ? 'is-editing' : ''}`}>
                <div className="formation-card-main">
                  <div className="formation-icon-box">
                    <Layers size={32} color={isEditing ? "#10b981" : "#00657C"} />
                  </div>

                  <div className="formation-info-content">
                    {isEditing ? (
                      <div className="edit-mode-inputs">
                        <input 
                          className="edit-input-title"
                          value={editForm.title}
                          onChange={e => setEditForm({...editForm, title: e.target.value})}
                          placeholder="Titre de la formation"
                        />
                        <textarea 
                          className="edit-input-desc"
                          value={editForm.description}
                          onChange={e => setEditForm({...editForm, description: e.target.value})}
                          placeholder="Description de la formation..."
                        />
                      </div>
                    ) : (
                      <>
                        <div className="info-header">
                          <div className="header-badges">
                            <span className="card-tag">{f.inheritedCategories?.[0]?.name || 'Général'}</span>
                            <span className="student-count-tag">
                              <Users size={14} />
                              {totalStudents} inscrit{totalStudents > 1 ? 's' : ''}
                            </span>
                          </div>
                          <h3>{f.title}</h3>
                        </div>
                        <p className="formation-description">{f.description}</p>
                      </>
                    )}
                  </div>

                  <div className="formation-actions">
                    {isEditing ? (
                      <div className="action-buttons-edit">
                        <button onClick={() => handleSave(f.id)} className="btn-icon-save" title="Enregistrer">
                          <Save size={20} />
                        </button>
                        <button onClick={handleCancelEdit} className="btn-icon-cancel" title="Annuler">
                          <X size={20} />
                        </button>
                      </div>
                    ) : (
                      <div className="action-buttons-view">
                        <button onClick={() => handleStartEdit(f)} className="btn-icon-edit" title="Modifier">
                          <Edit2 size={18} />
                        </button>
                        <button onClick={() => handleDelete(f.id)} className="btn-icon-delete" title="Supprimer">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* SECTION DES COURS ATTACHÉS */}
                <div className="formation-cours-section">
                  <h4>Modules inclus :</h4>
                  <div className="cours-selection-list">
                    {isEditing ? (
                      allCours.map(c => (
                        <button 
                          key={c.id}
                          type="button"
                          className={`cours-select-pill ${selectedCoursIds.includes(c.id) ? 'active' : ''}`}
                          onClick={() => toggleCourse(c.id)}
                        >
                          {selectedCoursIds.includes(c.id) ? <CheckSquare size={14} /> : <Square size={14} />}
                          {c.title}
                        </button>
                      ))
                    ) : (
                      f.cours && f.cours.length > 0 ? (
                        f.cours.map(c => (
                          <Link 
                            to={`/dashboard/cours/${c.id}`} 
                            key={c.id} 
                            className="mini-cours-badge-link"
                          >
                            <div className="badge-content">
                              <BookOpen size={14} />
                              <span>{c.title}</span>
                            </div>
                            <ChevronRight size={12} className="chevron" />
                          </Link>
                        ))
                      ) : (
                        <span className="no-data-text">Aucun module rattaché à cette formation.</span>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {errorMessage && <div className="quiz-error-toast">{errorMessage}</div>}
    </div>
  );
}