import React, { useState, useEffect } from 'react';
import { Search, Plus, BookOpen, Layout, HelpCircle, Trash2, Edit3, Eye } from 'lucide-react';
import { getAllFormations, getAllCours, getAllQuizzes, deleteQuiz } from '../../services/api';
import { EditQuizModal } from '../../components/EditQuizModal';
import { ViewQuizModal } from '../../components/ViewQuizModal';

// Types
import type { Quiz } from '../../types/quiz';
import type { Formation } from '../../types/formation';
import type { Cours } from '../../types/cours';

import '../../style/teacher/QuizPage.css';

interface QuizPageProps {
  
  onOpenCreateModal: (formationId: string, coursId: string) => void;
  coursList: Cours[];
}

export function QuizPage({ onOpenCreateModal, coursList: initialCoursList }: QuizPageProps) {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [formations, setFormations] = useState<Formation[]>([]);
  const [coursList, setCoursList] = useState<Cours[]>(initialCoursList || []);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [viewingQuiz, setViewingQuiz] = useState<Quiz | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormation, setSelectedFormation] = useState('');
  const [selectedCours, setSelectedCours] = useState('');
  const [loading, setLoading] = useState(true);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [qData, fData, cData] = await Promise.all([
        getAllQuizzes(),
        getAllFormations(),
        getAllCours()
      ]);
      setQuizzes(qData);
      setFormations(fData);
      setCoursList(cData);
    } catch (error) {
      console.error("Erreur chargement QuizPage:", error);
      setErrorMessage("Une erreur s'est produite lors du chargement des données.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredQuizzes = quizzes.filter(q => {
    const matchesSearch = q.title.toLowerCase().includes(searchQuery.toLowerCase());
    const parentCours = coursList.find(c => c.id === q.lecon?.coursId);
    const matchesFormation = !selectedFormation || 
      (selectedFormation === 'libre' ? !parentCours?.formationId : parentCours?.formationId === selectedFormation);
    const matchesCours = !selectedCours || parentCours?.id === selectedCours;
    return matchesSearch && matchesFormation && matchesCours;
  });

  const handleDelete = async (id: string) => {
    if (window.confirm("Supprimer ce quiz définitivement ?")) {
      try {
        await deleteQuiz(id);
        fetchData();
      } catch (err) {
        console.error("Erreur de suppression:", err);
        setErrorMessage("Erreur lors de la suppression");
      }
    }
  };

  return (
    <div className="quiz-page-container fade-in">
      <header className="page-header">
        <div className="header-left">
          <h1>Gestion des <span className="text-green">Quiz</span></h1>
        </div>
        
        <button 
          className="btn-new-quiz" 
          onClick={() => onOpenCreateModal(selectedFormation, selectedCours)}
        >
          <Plus size={18} /> <span>Nouveau Quiz</span>
        </button>
      </header>

      <div className="quiz-filters-bar">
        <div className="search-box">
          <Search size={18} />
          <input 
            type="text" 
            placeholder="Rechercher un quiz..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filters-group">
          <div className="filter-item">
            <Layout size={16} />
            <select 
              aria-label='selectedFormation'
              value={selectedFormation} 
              onChange={(e) => {
                setSelectedFormation(e.target.value);
                setSelectedCours(''); 
              }}
            >
              <option value="">Toutes les formations</option>
              <option value="libre">Cours libres (Sans formation)</option>
              {formations.map(f => (
                <option key={f.id} value={f.id}>{f.title}</option>
              ))}
            </select>
          </div>

          <div className="filter-item">
            <BookOpen size={16} />
            <select 
              aria-label='selectedCours'
              value={selectedCours} 
              onChange={(e) => setSelectedCours(e.target.value)}
              disabled={!selectedFormation && selectedFormation !== 'libre'}
            >
              <option value="">Tous les cours</option>
              {coursList
                .filter(c => !selectedFormation || (selectedFormation === 'libre' ? !c.formationId : c.formationId === selectedFormation))
                .map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
            </select>
          </div>
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
        </div>
      </div>

      {loading ? (
        <div className="loading-centered">Chargement des quiz...</div>
      ) : (
        <div className="quiz-grid">
          {filteredQuizzes.length > 0 ? (
            filteredQuizzes.map(quiz => (
              <div key={quiz.id} className="quiz-card">
                <div className="quiz-card-info">
                  <h3>{quiz.title}</h3>
                  <div className="quiz-metadata">
                    <span className="meta-item">
                      <BookOpen size={14} /> {quiz.lecon?.title || 'Leçon inconnue'}
                    </span>
                    <span className="meta-badge">
                      {quiz.questions?.length || 0} Questions
                    </span>
                  </div>
                </div>
                <div className="quiz-card-actions">
                  <button type='button' title='editButton' className="icon-btn edit" onClick={() => setEditingQuiz(quiz)}>
                    <Edit3 size={18} />
                  </button>
                  <button type='button' title='viewButton' className="icon-btn view" onClick={() => setViewingQuiz(quiz)}>
                    <Eye size={18} />
                  </button>
                  <button type='button' title='deletebutton' className="icon-btn delete" onClick={() => handleDelete(quiz.id)}>
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <HelpCircle size={48} />
              <p>Aucun quiz ne correspond à vos critères.</p>
            </div>
          )}
        </div>
      )}

      {editingQuiz && (
        <EditQuizModal 
          quiz={editingQuiz}
          coursList={coursList}
          onClose={() => setEditingQuiz(null)}
          onSuccess={() => { setEditingQuiz(null); fetchData(); }}
        />
      )}
      {viewingQuiz && (
        <ViewQuizModal quiz={viewingQuiz} onClose={() => setViewingQuiz(null)} />
      )}
    </div>
  );
}