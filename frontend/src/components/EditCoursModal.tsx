import React, { useState, useEffect } from 'react';
import { X, Save, Layout } from 'lucide-react';
import { updateCours, getAllCategories, getAllFormations } from '../services/api';
import type { Cours } from '../types/cours';

interface EditCoursModalProps {
  cours: Cours;
  onClose: () => void;
  onSuccess: () => void;
}

export const EditCoursModal: React.FC<EditCoursModalProps> = ({ cours, onClose, onSuccess }) => {
  const [title, setTitle] = useState(cours.title);
  const [formationId, setFormationId] = useState(cours.formationId || '');
  const [categorieId, setCategorieId] = useState(cours.categorieId);
  
  const [categories, setCategories] = useState<any[]>([]);
  const [formations, setFormations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const [cats, forms] = await Promise.all([getAllCategories(), getAllFormations()]);
      setCategories(cats);
      setFormations(forms);
    };
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateCours(cours.id, { 
        title, 
        formationId: formationId || null, 
        categorieId 
      });
      onSuccess();
      onClose();
    } catch (error) {
      alert("Erreur lors de la mise à jour");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content small-modal">
        <header className="modal-header">
          <div className="modal-title"><Layout size={20} /> <h2>Modifier le cours</h2></div>
          <button onClick={onClose} className="ferm-button"><X size={24} /></button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Titre du cours</label>
            <input 
              type="text" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label>Formation rattachée</label>
            <select value={formationId} onChange={(e) => setFormationId(e.target.value)}>
              <option value="">Aucune (Cours libre)</option>
              {formations.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Catégorie</label>
            <select value={categorieId} onChange={(e) => setCategorieId(e.target.value)} required>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <footer className="modal-footer">
            <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
            <button type="submit" disabled={loading} className="btn-primary">
              <Save size={18} /> {loading ? 'Enregistrement...' : 'Sauvegarder'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};