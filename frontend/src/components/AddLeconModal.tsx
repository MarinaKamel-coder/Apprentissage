import React, { useState } from 'react';
import { X, Video, AlignLeft, Tag, Save, Plus, FileText } from 'lucide-react';
// 1. Importez ReactQuill et son style
import ReactQuill from 'react-quill-new'
import 'react-quill-new/dist/quill.snow.css'; 
import { createLecon, updateLecon } from '../services/api';
import '../style/teacher/CoursPage.css';

interface AddLeconModalProps {
  coursId: string;
  leconToEdit?: any;
  onClose: () => void;
  onSuccess: () => void;
  currentCount: number; 
}

export const AddLeconModal: React.FC<AddLeconModalProps> = ({ coursId, leconToEdit, onClose, onSuccess,currentCount }) => {
  const [loading, setLoading] = useState(false);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: leconToEdit?.title || '',
    description: leconToEdit?.description || '',
    body: leconToEdit?.body || '',
    videoUrl: leconToEdit?.videoUrl || '',
  });

  // 2. Configuration de la barre d'outils (Toolbar)
    const modules = {
    toolbar: [
        [{ 'header': [1, 2, 3, false] }],
        [{ 'size': ['small', false, 'large', 'huge'] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        ['clean'] 
    ],
    // Désactive la recherche de liens automatiques qui déclenche souvent le tooltip
    clipboard: {
        matchVisual: false,
    
    },

    keyboard: {
    bindings: {
      tab: false,
    },
  },
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (leconToEdit) {
        await updateLecon(leconToEdit.id, formData);
      } else {
        const userString = localStorage.getItem('user');
        const userData = userString ? JSON.parse(userString) : null;
        const teacherId = userData?.user?.id || userData?.id;

        if (!teacherId) {
          setErrorMessage("Erreur d'identifiant. Veuillez vous reconnecter.");
          return;
        }

        const payload = { 
          ...formData, 
          coursId, 
          teacherId, 
          order: currentCount + 1 
        };

        await createLecon(payload);
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      setErrorMessage("Erreur lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '800px' }}> {/* Modale un peu plus large pour l'éditeur */}
        <header className="modal-header">
          <div className="modal-title">
            <Plus size={20} className="text-sage" />
            <h2>{leconToEdit ? "Modifier la section" : "Ajouter une nouvelle section"}</h2>
          </div>
          <button type='button' title='close-button' className="ferm-button" onClick={onClose}><X size={24} /></button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* ... Les champs Titre, Vidéo et Description restent identiques ... */}
          <div className="input-group">
            <label><Tag size={16} /> Titre de la leçon</label>
            <input type="text" className="form-input" aria-label='text' required value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>

          <div className="input-group">
            <label><Video size={16} /> URL de la Vidéo</label>
            <input type="url" className="form-input" aria-label='url' value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })} />
          </div>

          <div className="input-group">
            <label><AlignLeft size={16} /> Description / Résumé</label>
            <textarea className="form-input" aria-label='form-input'  required value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>

          {/* 3. REMPLACEMENT DU TEXTAREA PAR REACT-QUILL */}
          <div className="input-group">
            <label><FileText size={16} /> Contenu détaillé (Body)</label>
            <div className="quill-container" 
                data-gramm="false" 
                spellCheck={false}
            >
            <ReactQuill 
                theme="snow"
                value={formData.body}
                onChange={(content) => setFormData({ ...formData, body: content })}
                modules={modules}
                /* Désactive la barre de titre native qui peut bugger */
                placeholder="Rédigez votre cours ici..."
            />
            </div>
          </div>

          <footer className="modal-actions" >
            <button type="button" className="btn-link" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Enregistrement..." : (leconToEdit ? "Mettre à jour" : "Enregistrer")} 
              <Save size={18} style={{marginLeft: '8px'}} />
            </button>
          </footer>
        </form>

        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}

      </div>
    </div>
  );
};