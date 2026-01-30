import React, { useState, useEffect } from 'react';
// 1. Ajoutez l'icône Eye et X
import { Plus, Edit2, Trash2, MessageSquare, BookOpen, Eye, X } from 'lucide-react';
import type { Cours } from '../../types/cours';
import { AddLeconModal } from '../../components/AddLeconModal';
import { LeconView } from '../../components/LeconView'; // 2. Importez votre composant de rendu
import { getAllCours, deleteLecon, updateLecon } from '../../services/api';
import '../../style/CoursesPage.css';

export const CoursesPage: React.FC = () => {
  const [coursList, setCoursList] = useState<Cours[]>([]);
  const [selectedCoursId, setSelectedCoursId] = useState<string | null>(null);
  const [editingLecon, setEditingLecon] = useState<any | null>(null);
  const [previewLecon, setPreviewLecon] = useState<any | null>(null); // 3. État pour l'aperçu
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // ... (vos fonctions refreshData, toggleLeconStatus, handleDelete restent identiques)

  const refreshData = async () => {
    try {
      const data = await getAllCours();
      setCoursList(data);
      if (data.length > 0 && !selectedCoursId) {
        setSelectedCoursId(data[0].id);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des cours:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleLeconStatus = async (lecon: any) => {
    try {
      const newStatus = !lecon.published;
      await updateLecon(lecon.id, { published: newStatus });
      refreshData();
    } catch (error) {
      alert("Erreur lors du changement de statut");
    }
  };

  const handleDelete = async (leconId: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette leçon ?")) {
      try {
        await deleteLecon(leconId);
        refreshData();
      } catch (error) {
        alert("Erreur lors de la suppression");
      }
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const currentCours = coursList.find(c => c.id === selectedCoursId);

  if (loading) return <div className="loading-state">Chargement...</div>;
  if (!currentCours && !loading) return <div className="loading-state">Aucun cours trouvé.</div>;

  return (
    <div className="courses-dashboard-layout">
      {/* SIDEBAR */}
      <aside className="courses-nav-sidebar">
        {/* ... (votre code sidebar) */}
        <div className="sidebar-header">
          <h3><BookOpen size={18} /> Mes Cours</h3>
        </div>
        <div className="cours-menu-list">
          {coursList.map((c) => (
            <button 
              key={c.id} 
              className={`cours-menu-item ${selectedCoursId === c.id ? 'active' : ''}`}
              onClick={() => setSelectedCoursId(c.id)}
            >
              {c.title}
            </button>
          ))}
        </div>
      </aside>

      <div className="courses-detail-container">
        <header className="detail-header">
          <button className="btn-action-primary" onClick={() => setIsModalOpen(true)}>
            Nouvelle Leçon <Plus size={18} />
          </button>
          {/* ... (votre code header info) */}
          <div className="header-central-info">
            <h1>{currentCours?.title}</h1>
            <div className="meta-info-group">
              <div className="meta-item">Formation : <span>{currentCours?.formation?.title || 'Aucune'}</span></div>
              <div className="meta-item">Catégorie : <span>{currentCours?.categorie?.name || 'Général'}</span></div>
            </div>
          </div>
        </header>

        <div className="layout-split">
          <main className="lessons-column">
            {currentCours?.lecons && currentCours.lecons.length > 0 ? (
              currentCours.lecons.map((lecon, index) => (
                <article key={lecon.id} className="lecon-card">
                  <div className="lecon-status-bar">
                    <span className="lecon-label">Section {index + 1}</span>
                    <button 
                      className={`status-toggle-btn ${lecon.published ? 'active' : 'inactive'}`}
                      onClick={() => toggleLeconStatus(lecon)}>
                      {lecon.published ? 'Online' : 'Offline'}
                      <div className="toggle-dot"></div>
                    </button>
                  </div>
                  
                  <div className="lecon-content">
                    {/* ... (votre rendu de contenu de carte) */}
                    <div className="top-section">
                      <div className="media-box">
                        {lecon.videoUrl && <div className="video-indicator">Vidéo</div>}
                      </div>
                      <div className="title-section">
                        <label>Titre</label>
                        <p>{lecon.title}</p>
                      </div>
                    </div>
                    <div className="field-group">
                      <label>Description</label>
                      <div className="static-field desc-box">{lecon.description}</div>
                    </div>
                    
                    <footer className="lecon-footer">
                      <button className="btn-comment"><MessageSquare size={16} /> Commentaires</button>
                      <div className="management-btns">
                        {/* 4. BOUTON APERÇU AJOUTÉ ICI */}
                        <button 
                          title="Voir l'aperçu" 
                          className="btn-preview" 
                          onClick={() => setPreviewLecon(lecon)}
                        >
                          <Eye size={16} />
                        </button>

                        <button title="modifier" className="btn-edit" onClick={() => setEditingLecon(lecon)}>
                          <Edit2 size={16} />
                        </button>
                        <button title="supprimer" className="btn-delete" onClick={() => handleDelete(lecon.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </footer>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-results">Aucune leçon. Cliquez sur "Nouvelle Leçon".</div>
            )}
          </main>

          {/* ... (votre code sidebar quiz) */}
          <aside className="quiz-sidebar">
            <div className="sidebar-sticky">
              <h4 style={{marginBottom: '15px', color: 'var(--color-sage-dark)'}}>Quiz liés</h4>
              {currentCours?.lecons.filter(l => l.quizId).map((lecon, idx) => (
                <button key={lecon.id} className="quiz-button">Quiz {idx + 1}</button>
              ))}
              <button className="quiz-button final">Quiz Final</button>
              <button title='Ajouter un quiz' className="btn-sidebar-add"><Plus size={24} /></button>
            </div>
          </aside>
        </div>
      </div>

      {/* 5. MODALE D'APERÇU */}
      {previewLecon && (
        <div className="modal-overlay preview-overlay">
          <div className="modal-content preview-modal">
            <header className="modal-header">
              <div className="modal-title">
                <Eye size={20} className="text-sage" />
                <h2>Aperçu de la leçon</h2>
              </div>
              
              {/* Le bouton est de retour à droite */}
              <button type='button' title='closeButton' className="ferm-button" onClick={() => setPreviewLecon(null)}>
                <X size={24} />
              </button>
            </header>
            <div className="preview-scroll-area">
              <LeconView lecon={previewLecon} />
            </div>
          </div>
        </div>
      )}

      {/* MODALE AJOUT/EDITION */}
      {(isModalOpen || editingLecon) && selectedCoursId && (
        <AddLeconModal 
          coursId={selectedCoursId} 
          leconToEdit={editingLecon} 
          currentCount={currentCours?.lecons?.length || 0}
          onClose={() => {
            setIsModalOpen(false);
            setEditingLecon(null);
          }} 
          onSuccess={refreshData}
        />
      )}
    </div>
  );
};