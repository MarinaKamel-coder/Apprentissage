import React, { useState, useEffect } from 'react';
import { X, Save, Loader2, Trash2, Plus, CheckSquare, Square } from 'lucide-react';
import { updateQuiz, createQuestion, updateQuestion, deleteQuestion } from '../services/api';
import type { Quiz } from '../types/quiz';
import type { Cours } from '../types/cours';

interface Props {
  quiz: Quiz;
  coursList: Cours[];
  onClose: () => void;
  onSuccess: () => void;
}

export const EditQuizModal: React.FC<Props> = ({ quiz, coursList, onClose, onSuccess }) => {
  const [title, setTitle] = useState(quiz.title);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Synchronisation des données au chargement
  useEffect(() => {
    if (quiz && quiz.questions) {
      const loadedQuestions = quiz.questions.map((q: any) => ({
        ...q,
        responses: q.options || q.responses || []
      }));
      setQuestions(loadedQuestions);
    }
  }, [quiz]);

  const handleAddQuestion = () => {
    setQuestions([...questions, {
      text: '',
      responses: [
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false },
        { text: '', bonneReponse: false }
      ]
    }]);
  };

  const handleToggleCorrect = (qIdx: number, rIdx: number) => {
    const newQuestions = [...questions];
    newQuestions[qIdx].responses[rIdx].bonneReponse = !newQuestions[qIdx].responses[rIdx].bonneReponse;
    setQuestions(newQuestions);
  };

  const handleSave = async () => {
    if (!title.trim()) return alert("Le titre est requis");
    
    setLoading(true);
    try {
      // 1. Update du Quiz (Titre)
      await updateQuiz(quiz.id, { title });

      // 2. Gestion des questions
      for (const q of questions) {
        if (q.id) {
          // Question existante -> Update
          await updateQuestion(q.id, { 
            text: q.text, 
            responses: q.responses 
          });
        } else {
          // Nouvelle question ajoutée en mode édition -> Create
          await createQuestion({ 
            text: q.text, 
            quizId: quiz.id, 
            responses: q.responses 
          });
        }
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error(error);
      setErrorMessage("Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content quiz-modal-large">
        <header className="modal-header">
          <h2>Modifier le Quiz : {quiz.title}</h2>
          <button type='button' title='closeButton' onClick={onClose} className="close-btn"><X size={24} /></button>
        </header>

        <div className="modal-body scrollable">
          <div className="form-group">
            <label>Titre du Quiz</label>
            <input 
              aria-label='TitreQuiz'
              type="text" 
              className="q-input-text"
              value={title} 
              onChange={e => setTitle(e.target.value)} 
            />
          </div>

          <div className="questions-builder">
            {questions.map((q, qIdx) => (
              <div key={q.id || qIdx} className="question-card">
                <div className="q-card-header">
                  <span className="q-badge">Question {qIdx + 1}</span>
                </div>

                <input 
                  className="q-input-text"
                  placeholder="Texte de la question..."
                  value={q.text}
                  onChange={e => {
                    const newQ = [...questions];
                    newQ[qIdx].text = e.target.value;
                    setQuestions(newQ);
                  }}
                />

                <div className="responses-list">
                  {q.responses.map((resp: any, rIdx: number) => (
                    <div key={resp.id || rIdx} className={`response-item ${resp.bonneReponse ? 'is-correct' : ''}`}>
                      <button 
                        type="button"
                        onClick={() => handleToggleCorrect(qIdx, rIdx)}
                        className={`correct-toggle ${resp.bonneReponse ? 'active' : ''}`}
                      >
                        {resp.bonneReponse ? <CheckSquare color="#4CAF50" size={22} /> : <Square color="#ccc" size={22} />}
                      </button>
                      <input 
                        aria-label='reponsText'
                        type="text"
                        value={resp.text}
                        onChange={e => {
                          const newQ = [...questions];
                          newQ[qIdx].responses[rIdx].text = e.target.value;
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
            <Plus size={20} /> Ajouter une question
          </button>
        </div>

        <footer className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Annuler</button>
          <button className="btn-save" onClick={handleSave} disabled={loading}>
            {loading ? <Loader2 className="spinner" size={20} /> : <Save size={20} />}
            {loading ? "Enregistrement..." : "Enregistrer les modifications"}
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