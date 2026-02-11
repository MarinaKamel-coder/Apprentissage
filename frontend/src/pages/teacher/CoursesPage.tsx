import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Edit2, Trash2, MessageSquare, BookOpen, 
  Eye, X, Users, Settings 
} from 'lucide-react';

// Types et API
import type { Cours } from '../../types/cours';
import { 
  getAllCours, 
  deleteLecon, 
  updateLecon, 
  deleteCours 
} from '../../services/api';

// Composants
import { AddLeconModal } from '../../components/AddLeconModal';
import { EditCoursModal } from '../../components/EditCoursModal';
import { LeconView } from '../../components/LeconView';

// Style
import '../../style/teacher/CoursPage.css';

interface CoursesPageProps {
  onAddQuiz?: () => void;
}

export const CoursesPage: React.FC<CoursesPageProps> = ({ onAddQuiz }) => {
  // --- ÉTATS ---
  const [coursList, setCoursList] = useState<Cours[]>([]);
  const [selectedCoursId, setSelectedCoursId] = useState<string | null>(null);
  
  const [editingLecon, setEditingLecon] = useState<any | null>(null);
  const [previewLecon, setPreviewLecon] = useState<any | null>(null);
  const [isAddLeconModalOpen, setIsAddLeconModalOpen] = useState(false);
  const [editingCours, setEditingCours] = useState<Cours | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);



  // --- LOGIQUE DE DONNÉES ---
  const refreshData = async () => {
    try {
      const data = await getAllCours();
      setCoursList(data);
      
      if (data.length > 0 && !selectedCoursId) {
        setSelectedCoursId(data[0].id);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("Impossible de charger les cours.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const currentCours = coursList.find(c => c.id === selectedCoursId);

  const sortedLecons = useMemo(() => {
    if (!currentCours?.lecons) return [];
    return [...currentCours.lecons].sort((a, b) => {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
  }, [currentCours]);

  // --- ACTIONS ---
  const handleDeleteCours = async () => {
    if (!selectedCoursId || !currentCours) return;

    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le cours "${currentCours.title}" ?\n` +
      `Attention : cela supprimera définitivement toutes les leçons rattachées.`
    );

    if (confirmation) {
      try {
        setLoading(true);
        await deleteCours(selectedCoursId);
        setSelectedCoursId(null);
        await refreshData();
      } catch (error: any) {
        setErrorMessage(error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const toggleLeconStatus = async (lecon: any) => {
    try {
      await updateLecon(lecon.id, { published: !lecon.published });
      refreshData();
    } catch (error) {
      setErrorMessage("Erreur lors du changement de statut");
    }
  };

  const handleDeleteLecon = async (leconId: string) => {
    if (window.confirm("Supprimer cette leçon ?")) {
      try {
        await deleteLecon(leconId);
        refreshData();
      } catch (error) {
        setErrorMessage("Erreur lors de la suppression");
      }
    }
  };

  if (loading) return <div className="loading-state">Chargement des données...</div>;

  return (
    <div className="courses-dashboard-layout">
      {/* SIDEBAR GAUCHE */}
      <aside className="courses-nav-sidebar">
        <div className="sidebar-header">
          <h3><BookOpen size={18} /> Mes Cours</h3>
        </div>
        <div className="cours-menu-list">
          {coursList.map((c) => (
            <div key={c.id} className="menu-item-wrapper">
              <button 
                type='button' title='coursButton'
                className={`cours-menu-item ${selectedCoursId === c.id ? 'active' : ''}`}
                onClick={() => setSelectedCoursId(c.id)}
              >
                <span className="cours-title-text">{c.title}</span>
                {/* Badge corrigé : on utilise 'c' et non 'currentCours' */}
                <div className="student-count-badge">
                  <Users size={12} />
                  <span>{c.inscriptions?.length || 0}</span>
                </div>
              </button>
            </div>
          ))}
          {coursList.length === 0 && <p className="no-data">Aucun cours créé.</p>}
        </div>
      </aside>

      {/* ZONE PRINCIPALE */}
      <div className="courses-detail-container">
        {currentCours ? (
          <>
            <header className="detail-header">
              <div className="header-left-actions">
                <button type='button' title='nouvelle-Lecon' className="btn-action-primary" onClick={() => setIsAddLeconModalOpen(true)}>
                  Nouvelle Leçon <Plus size={18} />
                </button>
              </div>

              <div className="header-central-info">
                <div className="title-with-stats">
                  <h1>{currentCours.title}</h1>
                </div>
              
                <div className="meta-info-group">
                  <div className="meta-item">Formation : <span>{currentCours.formation?.title || 'Aucune'}</span></div>
                  <div className="meta-item">Catégorie : <span>{currentCours.categorie?.name || 'Général'}</span></div>
                </div>
              </div>

              <div className="header-right-actions">
                <button type='button'  className="btn-edit-cours" onClick={() => setEditingCours(currentCours)} title="Paramètres du cours">
                  <Settings size={18} />
                </button>
                <button type='button'  className="btn-delete-cours" onClick={handleDeleteCours} title="Supprimer le cours">
                  <Trash2 size={18} />
                </button>
              </div>
            </header>

            <div className="layout-split">
              <main className="lessons-column">
                {sortedLecons.length > 0 ? (
                  sortedLecons.map((lecon, index) => (
                    <article key={lecon.id} className="lecon-card">
                      <div className="lecon-status-bar">
                        <span className="lecon-label">Section {index + 1}</span>
                        <button 
                          type='button' title='leconButton'
                          className={`status-toggle-btn ${lecon.published ? 'active' : 'inactive'}`}
                          onClick={() => toggleLeconStatus(lecon)}>
                          {lecon.published ? 'Publié' : 'Brouillon'}
                          <div className="toggle-dot"></div>
                        </button>
                      </div>
                      
                      <div className="lecon-content">
                        <div className="top-section">
                          <div className="media-box">
                            {lecon.videoUrl && <div className="video-indicator">Vidéo</div>}
                          </div>
                          <div className="title-section">
                            <label>Titre de la leçon</label>
                            <p>{lecon.title}</p>
                          </div>
                        </div>
                        <div className="field-group">
                          <label>Description</label>
                          <div className="static-field desc-box">{lecon.description || "Aucune description."}</div>
                        </div>
                        
                        <footer className="lecon-footer">
                          <button type='button' title='commentButton' className="btn-comment"><MessageSquare size={16} /> Commentaires</button>
                          <div className="management-btns">
                            <button type='button'  title="Aperçu" className="btn-preview" onClick={() => setPreviewLecon(lecon)}>
                              <Eye size={16} />
                            </button>
                            <button type='button'  title="Modifier" className="btn-edit" onClick={() => setEditingLecon(lecon)}>
                              <Edit2 size={16} />
                            </button>
                            <button type='button'  title="Supprimer" className="btn-delete" onClick={() => handleDeleteLecon(lecon.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </footer>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="empty-results">Ce cours ne contient pas encore de leçons.</div>
                )}
              </main>

              <aside className="quiz-sidebar">
                <div className="sidebar-sticky">
                  <h4>Quiz rattachés</h4>
                  {currentCours.lecons.filter(l => l.quizId).map((lecon, idx) => (
                    <button type='button' title='quizButton' key={lecon.id} className="quiz-button">Quiz Leçon {idx + 1}</button>
                  ))}
                  <button type='button' title='addQuiz' onClick={onAddQuiz} className="btn-sidebar-add">
                    <Plus size={24} />
                  </button>
                </div>
              </aside>
            </div>
          </>
        ) : (
          <div className="no-selection-state">Veuillez sélectionner ou créer un cours.</div>
        )}
      </div>

      {/* --- MODALES --- */}
      {previewLecon && (
        <div className="modal-overlay preview-overlay">
          <div className="modal-content preview-modal">
            <header className="modal-header">
              <div className="modal-title"><Eye size={20} /> <h2>Aperçu</h2></div>
              <button type='button' title='fermButton' className="ferm-button" onClick={() => setPreviewLecon(null)}><X size={24} /></button>
            </header>
            <div className="preview-scroll-area">
              <LeconView lecon={previewLecon} />
            </div>
          </div>
        </div>
      )}

      {(isAddLeconModalOpen || editingLecon) && selectedCoursId && (
        <AddLeconModal 
          coursId={selectedCoursId} 
          leconToEdit={editingLecon} 
          currentCount={currentCours?.lecons?.length || 0}
          onClose={() => { setIsAddLeconModalOpen(false); setEditingLecon(null); }} 
          onSuccess={refreshData}
        />
      )}

      {editingCours && (
        <EditCoursModal 
          cours={editingCours} 
          onClose={() => setEditingCours(null)} 
          onSuccess={refreshData} 
        />
      )}

      {errorMessage && (
        <div className="error-toast">
          {errorMessage}
          <button type='button' title='fermButton' onClick={() => setErrorMessage(null)}><X size={14} /></button>
        </div>
      )}
    </div>
  );
};