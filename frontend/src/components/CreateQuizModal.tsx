import React, { useState, useMemo } from 'react';
import { X, Plus, Trash2, Save, Loader2, CheckSquare, Square } from 'lucide-react';
import { createQuiz, createQuestion } from '../services/api';
import type { Cours } from '../types/cours';
import '../style/teacher/QuizPage.css';

interface Props {
  coursList: Cours[];
  onClose: () => void;
  onSuccess: () => void; 
  selectedFormationId?: string;
  selectedCoursId?: string;
}

export const CreateQuizModal: React.FC<Props> = ({ 
  coursList, 
  onClose, 
  onSuccess,
  selectedFormationId,
  selectedCoursId 
}) => {
  const [title, setTitle] = useState('');
  const [selectedLeconId, setSelectedLeconId] = useState('');
  const [loading, setLoading] = useState(false);

  const [questions, setQuestions] = useState([
    {
      text: '',
      responses: [
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false }
      ]
    }
  ]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // LOGIQUE DE FILTRAGE 
  const leconsDisponibles = useMemo(() => {
    return (coursList || [])
      .filter(c => {
        if (selectedCoursId) return c.id === selectedCoursId;
    
        if (selectedFormationId) {
          if (selectedFormationId === 'libre') return !c.formationId;
          return c.formationId === selectedFormationId;
        }
        
        return true;
      })
      .flatMap(c => c.lecons || [])
      .filter(l => !l.quizId); 
  }, [coursList, selectedFormationId, selectedCoursId]);

  const handleAddQuestion = () => {
    setQuestions([...questions, {
      text: '',
      responses: [
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
      ]
    }]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleToggleCorrect = (qIdx: number, oIdx: number) => {
    const newQuestions = [...questions];
    newQuestions[qIdx].responses[oIdx].bonneReponse = !newQuestions[qIdx].responses[oIdx].bonneReponse;
    setQuestions(newQuestions);
  };

  const handleSave = async () => {
    const isInvalid = questions.some(q => !q.responses.some(opt => opt.bonneReponse));
  
    if (isInvalid) {
      setErrorMessage("Chaque question doit avoir au moins une réponse correcte sélectionnée.");
      return;
    }
    if (!title || !selectedLeconId) {
      setErrorMessage("Veuillez remplir le titre et sélectionner une leçon.");
      return;
    }

    setLoading(true);
    try {
      const quizResult = await createQuiz({ 
        title, 
        leconId: selectedLeconId 
      });
      const quizId = quizResult.quiz.id;

      for (const q of questions) {
        if (!q.text.trim()) continue;
        await createQuestion({
          text: q.text,
          quizId: quizId,
          responses: q.responses 
        });
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || "Erreur lors de la création");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content quiz-modal-large">
        <header className="modal-header">
          <div>
            <h2>Créer un Nouveau Quiz</h2>
          </div>
          <button type='button' title='close-Button' onClick={onClose} className="close-Button"><X size={24} /></button>
        </header>

        <div className="modal-body scrollable">
          <div className="setup-section">
            <div className="form-group">
              <label>Titre du Quiz</label>
              <input 
                type="text" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                placeholder="Ex: Quiz d'introduction au JavaScript"
              />
            </div>
            <div className="form-group">
              <label>Assigner à la Leçon ({leconsDisponibles.length} disponibles)</label>
              <select aria-label='selectedLecon' value={selectedLeconId} onChange={e => setSelectedLeconId(e.target.value)}>
                <option value="">-- Choisir une leçon --</option>
                {leconsDisponibles.map(l => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
            </div>
          </div>

          <hr className="divider" />

          <div className="questions-builder">
            {questions.map((q, qIdx) => (
              <div key={qIdx} className="question-card">
                <div className="q-card-header">
                  <span className="q-badge">Question {qIdx + 1}</span>
                  <button type='button' title='deleteButton' onClick={() => handleRemoveQuestion(qIdx)} className="delete-btn">
                    <Trash2 size={18} />
                  </button>
                </div>

                <input 
                  className="q-input-text"
                  placeholder="Posez votre question ici..."
                  value={q.text}
                  onChange={e => {
                    const newQ = [...questions];
                    newQ[qIdx].text = e.target.value;
                    setQuestions(newQ);
                  }}
                />

                <div className="responses-list">
                  <p className="helper-text">Cochez les cases pour définir les bonnes réponses</p>
                  {q.responses.map((opt, oIdx) => (
                    <div key={oIdx} className={`response-item ${opt.bonneReponse ? 'is-correct' : ''}`}>
                      <button 
                        type="button"
                        onClick={() => handleToggleCorrect(qIdx, oIdx)}
                        className={`correct-toggle ${opt.bonneReponse ? 'active' : ''}`}
                      >
                        {opt.bonneReponse ? (
                          <CheckSquare color="#4CAF50" size={22} fill="#f1f9f1" />
                        ) : (
                          <Square color="#ccc" size={22} />
                        )}
                      </button>
                      <input 
                        type="text"
                        placeholder={`Option de réponse ${oIdx + 1}`}
                        value={opt.text}
                        onChange={e => {
                          const newQ = [...questions];
                          newQ[qIdx].responses[oIdx].text = e.target.value;
                          setQuestions(newQ);
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button className="btn-add-q" onClick={handleAddQuestion}>
            <Plus size={20} /> Ajouter une autre question
          </button>
        </div>

        <footer className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Annuler</button>
          <button className="btn-save" onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="spinner" size={20} /> : <Save size={20} />}
            {loading ? "Création en cours..." : "Publier le Quiz"}
          </button>
        </footer>

        
          {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
      </div>
    </div>
  );
};