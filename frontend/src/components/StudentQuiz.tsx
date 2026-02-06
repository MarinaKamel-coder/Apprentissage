import React, { useState, useEffect } from "react";
import { CheckCircle2, XCircle, Trophy, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../config";
import { getAuthHeaders } from "../services/api";
import type { Quiz } from "../types/quiz";
import type { Reponse } from "../types/reponse";
import "../style/StudentQuiz.css";

interface StudentQuizProps {
  quizId: string;
  onClose?: () => void;
}

export const StudentQuiz: React.FC<StudentQuizProps> = ({ quizId, onClose }) => {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [validated, setValidated] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [showResultsPopup, setShowResultsPopup] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE_URL}/quiz/${quizId}`, {
          headers: getAuthHeaders(),
        });
        if (!res.ok) throw new Error("Quiz introuvable");
        const data = await res.json();
        console.log("Quiz data received:", JSON.stringify(data, null, 2));
        setQuiz(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  if (loading) {
    return (
      <div className="sq-container sq-loading">
        <Loader2 size={32} className="sq-spinner" />
        <p>Chargement du quiz...</p>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="sq-container sq-error">
        <XCircle size={32} color="#ef4444" />
        <p>{error || "Quiz introuvable"}</p>
        {onClose && <button className="sq-btn sq-btn-secondary" onClick={onClose}>Retour</button>}
      </div>
    );
  }

  const questions = quiz.questions || [];

  if (questions.length === 0) {
    return (
      <div className="sq-container sq-empty">
        <p>Ce quiz ne contient aucune question.</p>
        {onClose && <button className="sq-btn sq-btn-secondary" onClick={onClose}>Retour</button>}
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const options: Reponse[] = (currentQuestion as any).options || (currentQuestion as any).responses || [];

  const correctCount = options.filter((o) => o.bonneReponse).length;
  const isMultiple = correctCount > 1;

  const toggleAnswer = (reponseId: string) => {
    if (validated) return;
    setSelectedAnswers((prev) => {
      if (isMultiple) {
        if (prev.includes(reponseId)) {
          return prev.filter((id) => id !== reponseId);
        }
        return [...prev, reponseId];
      }
      return [reponseId];
    });
  };

  const handleValidate = () => {
    const correctIds = options.filter((o) => o.bonneReponse).map((o) => o.id);
    const correct =
      correctIds.length === selectedAnswers.length &&
      correctIds.every((id) => selectedAnswers.includes(id));

    setIsCorrect(correct);
    if (correct) setScore((prev) => prev + 1);
    setValidated(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswers([]);
      setValidated(false);
      setIsCorrect(false);
    }
  };

  const handleShowResults = () => {
    setShowResultsPopup(true);
  };

  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div className="sq-container">
      <div className="sq-header">
        <h2>{quiz.title}</h2>
        {quiz.description && <p className="sq-description">{quiz.description}</p>}
      </div>

      {/* Barre de progression */}
      <div className="sq-progress-bar">
        <div
          className="sq-progress-fill"
          style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        />
      </div>
      <div className="sq-progress-text">
        Question {currentIndex + 1} / {questions.length}
        {isMultiple && <span className="sq-multi-hint">(plusieurs réponses possibles)</span>}
      </div>

      {/* Question courante */}
      <div className="sq-question-card">
        <h3 className="sq-question-text">{currentQuestion.text}</h3>

        <div className="sq-options">
          {options.map((opt) => {
            let className = "sq-option";
            const isSelected = selectedAnswers.includes(opt.id);

            if (isSelected && !validated) className += " selected";
            if (validated) {
              if (opt.bonneReponse) className += " correct";
              if (isSelected && !opt.bonneReponse) className += " incorrect";
            }

            return (
              <button
                key={opt.id}
                className={className}
                onClick={() => toggleAnswer(opt.id)}
                disabled={validated}
              >
                <span className="sq-option-indicator">
                  {validated && opt.bonneReponse ? (
                    <CheckCircle2 size={20} color="#059669" />
                  ) : validated && isSelected && !opt.bonneReponse ? (
                    <XCircle size={20} color="#ef4444" />
                  ) : isSelected ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <span className="sq-option-circle" />
                  )}
                </span>
                <span className="sq-option-text">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback apres validation */}
        {validated && (
          <div className={`sq-feedback ${isCorrect ? "correct" : "incorrect"}`}>
            {isCorrect ? (
              <>
                <CheckCircle2 size={20} /> Bonne réponse !
              </>
            ) : (
              <>
                <XCircle size={20} /> Mauvaise réponse
              </>
            )}
          </div>
        )}
      </div>

      {/* Boutons d'action */}
      <div className="sq-navigation">
        {!validated ? (
          <button
            className="sq-btn sq-btn-primary sq-btn-center"
            onClick={handleValidate}
            disabled={selectedAnswers.length === 0}
          >
            Valider la réponse
          </button>
        ) : isLastQuestion ? (
          <button
            className="sq-btn sq-btn-submit sq-btn-center"
            onClick={handleShowResults}
          >
            Voir les résultats
          </button>
        ) : (
          <button
            className="sq-btn sq-btn-primary sq-btn-center"
            onClick={handleNext}
          >
            Question suivante
          </button>
        )}
      </div>

      {onClose && !validated && (
        <div className="sq-close-row">
          <button className="sq-btn sq-btn-link" onClick={onClose}>
            Annuler et revenir
          </button>
        </div>
      )}

      {/* Popup de résultats */}
      {showResultsPopup && (
        <div className="sq-popup-overlay">
          <div className="sq-popup">
            <div className="sq-popup-content">
              <Trophy size={48} color={score >= Math.ceil(questions.length / 2) ? "#059669" : "#f59e0b"} />
              <h2>Quiz terminé !</h2>
              <p className="sq-popup-score">
                Vous avez eu <strong>{score}</strong> sur <strong>{questions.length}</strong> question{questions.length > 1 ? "s" : ""}
              </p>
              <div className={`sq-popup-percentage ${score >= Math.ceil(questions.length / 2) ? "success" : "warning"}`}>
                {Math.round((score / questions.length) * 100)}%
              </div>
              {score >= Math.ceil(questions.length / 2) ? (
                <p className="sq-popup-message success">Félicitations !</p>
              ) : (
                <p className="sq-popup-message warning">Continuez à étudier, vous pouvez réessayer !</p>
              )}
              <button className="sq-btn sq-btn-primary" onClick={onClose}>
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
