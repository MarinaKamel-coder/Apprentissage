import React, { useState, useEffect } from 'react';
import { X, Check, BookOpen, Layout, Loader2 } from 'lucide-react';
import { createFormation, updateCours, getAllCategories } from '../services/api';
import type { Cours } from '../types/cours';
import type { Categorie } from '../types/categorie';
import '../style/DashboardTeacher.css'; 

interface Props {
  isOpen: boolean;
  coursList: Cours[]; 
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateFormationModal({ isOpen, coursList, onClose, onSuccess }: Props) {
  // --- ÉTATS DU FORMULAIRE ---
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categorieId, setCategorieId] = useState('');
  const [selectedCoursIds, setSelectedCoursIds] = useState<string[]>([]);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  
  // --- ÉTATS UI ---
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Charger les catégories au montage
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error("Erreur catégories:", err);
      }
    };
    if (isOpen) fetchCats();
  }, [isOpen]);

  if (!isOpen) return null;

  // Filtrer pour ne montrer que les cours qui ne sont pas encore dans une formation
  const availableCours = coursList.filter(c => !c.formationId);

  const toggleCours = (id: string) => {
    setSelectedCoursIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return setError("Le titre est requis");
    
    setLoading(true);
    setError(null);

    try {
      // 1. Création de la formation
      const response = await createFormation({
        title,
        description,
        categories: categorieId ? [categorieId] : []
      });

      const newFormationId = response.formation.id;

      // 2. Liaison des cours 
      if (selectedCoursIds.length > 0) {
        await Promise.all(
          selectedCoursIds.map(cid => 
            updateCours(cid, { formationId: newFormationId })
          )
        );
      }

      // 3. Finalisation
      onSuccess();
      onClose();
      // Reset
      setTitle('');
      setDescription('');
      setSelectedCoursIds([]);
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content formation-modal">
        <div className="modal-header">
          <div className="title-with-icon">
            <Layout className="text-green" size={24} />
            <h2>Nouvelle Formation</h2>
          </div>
          <button type='button' title='closeButton' onClick={onClose} className="btn-close"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label>Titre de la formation</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Devenir un expert React"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez les objectifs de cette formation..."
              className="form-input text-area"
            />
          </div>

          <div className="form-group">
            <label>Catégorie</label>
            <select 
              aria-label='categorie'
              value={categorieId} 
              onChange={(e) => setCategorieId(e.target.value)}
              className="form-input"
            >
              <option value="">Sélectionner une catégorie</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Inclure des cours ({selectedCoursIds.length} sélectionnés)</label>
            <div className="cours-selection-grid">
              {availableCours.length > 0 ? (
                availableCours.map(c => (
                  <div 
                    key={c.id} 
                    className={`cours-selection-item ${selectedCoursIds.includes(c.id) ? 'active' : ''}`}
                    onClick={() => toggleCours(c.id)}
                  >
                    <div className="selection-status">
                      {selectedCoursIds.includes(c.id) ? <Check size={14} color="white" /> : <BookOpen size={14} />}
                    </div>
                    <span className="cours-title-label">{c.title}</span>
                  </div>
                ))
              ) : (
                <p className="no-data-text">Aucun cours libre disponible.</p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
              Annuler
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Créer la formation"}
            </button>
          </div>
        </form>
        
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
      </div>
    </div>
  );
}