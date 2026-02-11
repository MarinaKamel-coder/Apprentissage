import React, { useState, useEffect } from 'react'; 
import { Loader2, X } from 'lucide-react';
import { createCours, getAllCategories, createCategorie, uploadCoursImage } from '../services/api';
import type { Formation } from '../types/formation';
import '../style/teacher/CreateModal.css';

interface Props {
  formations: Formation[];
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateCoursModal({ formations, onClose, onSuccess }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formationId, setFormationId] = useState('');
  const [categorieId, setCategorieId] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // États pour l'ajout rapide sans bouton
  const [isAddingNewCat, setIsAddingNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  // Chargement initial des catégories
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await getAllCategories();
        setCategories(data);
      } catch (err) {
        console.error("Erreur catégories:", err);
        setErrorMessage("Impossible de charger les catégories.");
      }
    };
    fetchCats();
  }, []);

  // Détecte le choix "+ Ajouter..." dans le select
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "NEW_CATEGORY_TRIGGER") {
      setIsAddingNewCat(true);
      setCategorieId(''); 
    } else {
      setCategorieId(value);
      setIsAddingNewCat(false);
    }
  };

  // Création d'une catégorie 
  const handleAddNewCategory = async () => {
    if (!newCatName.trim()) return;
    setLoading(true);
    try {
      const newCat = await createCategorie(newCatName);
      setCategories(prev => [...prev, newCat]);
      setCategorieId(newCat.id); 
      setIsAddingNewCat(false);
      setNewCatName('');
      setError('');
    } catch (err: any) {
      console.error(err);
      setErrorMessage("Erreur lors de la création de la catégorie");
    } finally {
      setLoading(false);
    }
  };

  // Soumission finale du formulaire de cours
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categorieId) return setError('Veuillez sélectionner une catégorie.');
    
    setLoading(true);
    setError('');
    try {
      const coursResponse = await createCours({ 
        title, 
        description, 
        formationId: formationId || null, 
        categorieId 
      });

      if (imageFile) {
          await uploadCoursImage(coursResponse.cours.id, imageFile);
        }

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Erreur lors de la création du cours');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-content">
        <button onClick={onClose} className="close-button" aria-label="Fermer la modale" title="Fermer">
          <X size={24} />
        </button>

        <div className="modal-header">
          <h2 id="modal-title">Nouveau Cours</h2>
        </div>

        {error && <div className="error-alert" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>

          {/* IMAGE PREVIEW */}
          <div className="form-group">
            <label>Image du cours</label>
            <div
              className="image-upload"
              onClick={() => document.getElementById("cours-image-input")?.click()}>
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Cours preview"
                  className="image-preview"
                />
              ) : (
                <div className="image-preview" />
              )}

              <input
                id="cours-image-input"
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setImageFile(file);
                  const reader = new FileReader();
                  reader.onload = () => setImagePreview(reader.result as string);
                  reader.readAsDataURL(file);
                }}
              />
            </div>
          </div>

          {/* SECTION CATEGORIE */}
          <div className="input-group">
            <label htmlFor="category-select">Catégorie du cours *</label>
            <div className="input-wrapper">
              {!isAddingNewCat ? (
                <>
                  <select
                    id="category-select"
                    className="form-select with-icon"
                    title="Sélectionner une catégorie"
                    value={categorieId}
                    onChange={handleSelectChange}
                    required
                  >
                    <option value="">-- Sélectionner --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                    <option value="NEW_CATEGORY_TRIGGER" className="add-option">
                      + Ajouter une catégorie...
                    </option>
                  </select>
                </>
              ) : (
                <div className="quick-add-container">
                  <input 
                    id="new-category-input"
                    type="text"
                    className="form-input new-cat-focus"
                    placeholder="Nom"
                    title="Saisir le nom"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault(); 
                        handleAddNewCategory();
                      } else if (e.key === 'Escape') {
                        setIsAddingNewCat(false);
                        setNewCatName('');
                      }
                    }}
                  />
                  <small className="input-help-text">
                    Appuyez sur <strong>Échap</strong> pour annuler
                  </small>
                </div>
              )}
            </div>
          </div>

          {/* SECTION FORMATION */}
          <div className="input-group">
            <label htmlFor="formation-select">Formation (Optionnel)</label>
            <select
              id="formation-select"
              className="form-select"
              title="Lier à une formation"
              value={formationId}
              onChange={(e) => setFormationId(e.target.value)}
            >
              <option value="">-- Aucun (Cours libre) --</option>
              {formations.map((f) => (
                <option key={f.id} value={f.id}>{f.title}</option>
              ))}
            </select>
          </div>

          {/* SECTION TITRE */}
          <div className="input-group">
            <label htmlFor="course-title">Titre du cours *</label>
            <input
              id="course-title"
              type="text"
              className="form-input"
              placeholder="Ex: Introduction à TypeScript"
              title="Saisir le titre"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              onClick={onClose} 
              className="btn-secondary" 
              disabled={loading}
            >
              Annuler
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading}
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : "Publier le cours"}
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