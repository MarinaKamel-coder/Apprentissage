import React from 'react';
import { X, CheckCircle2, Circle } from 'lucide-react';
import type { Quiz } from '../types/quiz';
import '../style/teacher/QuizPage.css';

export const ViewQuizModal = ({ quiz, onClose }: { quiz: Quiz, onClose: () => void }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content quiz-modal-large">
        <header className="modal-header">
          <h2>Aperçu : {quiz.title}</h2>
          <button onClick={onClose} className="close-btn" aria-label="Fermer">
            <X size={24} />
          </button>
        </header>

        <div className="modal-body scrollable">
          <div className="preview-container">
            {quiz.questions && quiz.questions.length > 0 ? (
              quiz.questions.map((q, qIdx) => (
                <div key={q.id || qIdx} className="preview-question-card">
                  <h3>{qIdx + 1}. {q.text}</h3>
                  <div className="preview-responses">
                    {(q.options || q.responses)?.map((opt: any, oIdx: number) => (
                      <div 
                        key={opt.id || oIdx} 
                        className={`preview-item ${opt.bonneReponse ? 'correct' : ''}`}
                      >
                        {opt.bonneReponse ? (
                          <CheckCircle2 size={18} color="#4CAF50" />
                        ) : (
                          <Circle size={18} color="#ccc" />
                        )}
                        <span>{opt.text}</span>
                        {opt.bonneReponse && (
                          <small className="correct-label">(Bonne réponse)</small>
                        )}
                      </div>
                    ))}
                    
                    {/* Message si aucune option n'est trouvée pour une question */}
                    {(!q.options && !q.responses) && (
                      <p className="no-data">Aucune réponse définie pour cette question.</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="no-data">Ce quiz ne contient aucune question.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};