import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom'; // Import du composant Link
import { 
  BookOpen, Search, Layers, Edit2, Save, X, 
  Trash2, CheckSquare, Square, ChevronRight 
} from 'lucide-react';
import { 
  getAllFormations, 
  updateFormation, 
  deleteFormation, 
  getAllCours, 
  updateCours 
} from '../../services/api';
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';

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

  // --- CHARGEMENT ---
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
      
      // 1. Update Formation
      await updateFormation(id, editForm);

      // 2. Sync des Cours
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
        {/* sélecteur de catégorie */}
        <div className="category-filter-wrapper">
          <Layers size={18} className="filter-icon" />
          <select 
            className="category-select"
            aria-label='category'
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Affichage du nombre de résultats  */}
      <div className="results-count">
        {filteredFormations.length} formation(s) trouvée(s)
      </div>

      {loading && !editingId ? (
        <div className="loading-state"><div className="spinner"></div></div>
      ) : (
        <div className="formations-list-detailed">
          {filteredFormations.map((f) => {
            const isEditing = editingId === f.id;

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
                          placeholder="Description..."
                        />
                      </div>
                    ) : (
                      <>
                        <div className="info-header">
                          <span className="card-tag">{f.inheritedCategories?.[0]?.name || 'Général'}</span>
                          <h3>{f.title}</h3>
                        </div>
                        <p className="formation-description">{f.description}</p>
                      </>
                    )}
                  </div>

                  <div className="formation-actions">
                    {isEditing ? (
                      <div className="action-buttons-edit">
                        <button onClick={() => handleSave(f.id)} className="btn-icon-save" title="Sauvegarder">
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

                <div className="formation-cours-section">
                  <h4>Modules et Cours :</h4>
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
                        <span className="no-data-text">Aucun cours rattaché</span>
                      )
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {errorMessage && <div className="quiz-error">{errorMessage}</div>}
    </div>
  );
}