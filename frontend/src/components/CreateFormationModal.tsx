import React, { useState, useEffect } from 'react';
import { X, FolderPlus, BookOpen } from 'lucide-react';
import { createFormation, getAllCategories, createCategorie, getAllCours, updateCours } from '../services/api';
import '../style/DashboardTeacher.css';

interface Props {
  isOpen?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateFormationModal({ isOpen, onClose, onSuccess }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categorieId, setCategorieId] = useState<string>('');
  const [selectedCoursIds, setSelectedCoursIds] = useState<string[]>([]);
  
  const [categories, setCategories] = useState<any[]>([]);
  const [availableCours, setAvailableCours] = useState<any[]>([]);
  
  const [isAddingNewCat, setIsAddingNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) fetchInitialData();
  }, [isOpen]);

  const fetchInitialData = async () => {
    try {
      const [cats, cours] = await Promise.all([getAllCategories(), getAllCours()]);
      setCategories(cats);
      // Filtrer pour ne montrer que les cours qui n'ont pas encore de formation
      setAvailableCours(cours.filter((c: any) => !c.formationId));
    } catch (err) {
      setError("Erreur de chargement des données");
    }
  };

  if (!isOpen) return null;

  const handleCatKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!newCatName.trim()) return;
      try {
        setLoading(true);
        const newCat = await createCategorie(newCatName);
        setCategories(prev => [...prev, newCat]);
        setCategorieId(newCat.id);
        setIsAddingNewCat(false);
        setNewCatName('');
        setError('');
      } catch (err: any) {
        setError("Erreur lors de la création de la catégorie");
      } finally {
        setLoading(false);
      }
    } else if (e.key === 'Escape') {
      setIsAddingNewCat(false);
      setNewCatName('');
    }
  };

  const toggleCours = (id: string) => {
    setSelectedCoursIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categorieId) return setError("Veuillez sélectionner une catégorie.");
    
    setLoading(true);
    setError('');

    try {
      const formation = await createFormation({ 
        title, 
        description, 
        categories: [categorieId] 
      });

      // Si des cours ont été sélectionnés, on les lie à la nouvelle formation
      if (selectedCoursIds.length > 0) {
        await Promise.all(
          selectedCoursIds.map(id => updateCours(id, { formationId: formation.id }))
        );
      }

      // Nettoyage et succès
      onSuccess();
      onClose();
      setTitle('');
      setDescription('');
      setCategorieId('');
      setSelectedCoursIds([]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button type="button" className="close-button" title= "closeButton" onClick={onClose}>
          <X size={24} />
        </button>
        
        <div className="modal-header">
          <h2><FolderPlus /> Nouvelle Formation</h2>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="form-title">Titre de la formation *</label>
            <input 
              id="form-title"
              className="form-input" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>

          <div className="input-group">
            <label htmlFor="form-desc">Description *</label>
            <textarea 
              id="form-desc"
              className="form-input" 
              aria-label='description'
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label> Catégorie *</label>
            <div className="cours-selection-grid">
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  type="button" 
                  className={`cours-chip ${categorieId === cat.id ? 'selected' : ''}`}
                  onClick={() => setCategorieId(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
              
              {!isAddingNewCat ? (
                <button type="button" className="cours-chip add-chip" onClick={() => setIsAddingNewCat(true)}>
                  + Créer
                </button>
              ) : (
                <input 
                  className="form-input quick-cat-input" 
                  placeholder="Nom" 
                  autoFocus 
                  onKeyDown={handleCatKeyDown}
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="input-group">
            <label><BookOpen size={16} /> Inclure des cours (Optionnel)</label>
            <div className="cours-selection-grid">
              {availableCours.length > 0 ? (
                availableCours.map(c => (
                  <button 
                    key={c.id}
                    type="button"
                    className={`cours-chip ${selectedCoursIds.includes(c.id) ? 'selected' : ''}`}
                    onClick={() => toggleCours(c.id)}
                  >
                    {c.title}
                  </button>
                ))
              ) : (
                <small className="no-data">Aucun cours disponible pour le moment</small>
              )}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Publication...' : 'Publier la formation'}
          </button>
        </form>
      </div>
    </div>
  );
}