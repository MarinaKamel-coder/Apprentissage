import React, { useState } from 'react';
import { X, Tag } from 'lucide-react';
import { createCategorie } from '../services/api';
import '../style/teacher/DashboardTecher.css';

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateCategoryModal({ onClose, onSuccess }: Props) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError('');

    try {
      await createCategorie(name);
      onSuccess(); 
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage( "Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-content">
        <button 
          onClick={onClose} 
          className="close-button" 
          aria-label="Fermer la fenêtre"
          title="Fermer"
        >
          <X size={20}/>
        </button>
        
        <div className="modal-header">
          <h2 id="modal-title">
            <Tag size={20} /> Nouvelle Catégorie
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="new-cat-name">Nom de la catégorie *</label>
            <input 
              id="new-cat-name"
              type="text"
              className="form-input"
              placeholder="Ex: Informatique, Management..."
              title="Saisir le nom de la catégorie"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>
          
          {error && <div className="error-alert" role="alert">{error}</div>}

          <button 
            type="submit" 
            className="btn-primary"
            disabled={loading || !name.trim()}
          >
            {loading ? 'Création...' : 'Ajouter la catégorie'}
          </button>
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