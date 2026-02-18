import React, { useState, useEffect, useCallback } from "react";
import { CheckCircle2, XCircle, Trophy, Loader2 } from "lucide-react";
import { API_BASE_URL } from "../config";
import { getAuthHeaders } from "../services/api";
import type { Quiz } from "../types/quiz";
import type { Reponse } from "../types/reponse";
import "../style/student/StudentQuiz.css";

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

  const fetchQuiz = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/quiz/${quizId}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Erreur ${res.status}`);
      }
      const data = await res.json();
      setQuiz(data);
      // If questions don't include options, try fetching all quizzes (which includes options)
      const missingOptions = Array.isArray(data.questions) && data.questions.length > 0 && !(Array.isArray((data.questions[0] as any).options) || Array.isArray((data.questions[0] as any).responses));
      if (missingOptions) {
        try {
          const allRes = await fetch(`${API_BASE_URL}/api/quiz`, { headers: getAuthHeaders() });
          if (allRes.ok) {
            const all = await allRes.json();
            const found = Array.isArray(all) ? all.find((q: any) => q.id === data.id) : null;
            if (found) setQuiz(found);
          }
        } catch (e) {
          // ignore, we already set quiz without options
        }
      }
    } catch (err: any) {
      setError(err?.message || "Erreur lors du chargement du quiz");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  // reset state when quizId changes
  useEffect(() => {
    setScore(0);
    setCurrentIndex(0);
    setSelectedAnswers([]);
    setValidated(false);
    setIsCorrect(false);
    setShowResultsPopup(false);
    fetchQuiz();
  }, [quizId, fetchQuiz]);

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
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
          <button className="sq-btn sq-btn-secondary" onClick={fetchQuiz}>
            Réessayer
          </button>
          {onClose && (
            <button className="sq-btn sq-btn-secondary" onClick={onClose}>
              Retour
            </button>
          )}
        </div>
      </div>
    );
  }

  const questions = Array.isArray(quiz.questions) ? quiz.questions : [];

  if (questions.length === 0) {
    return (
      <div className="sq-container sq-empty">
        <p>Ce quiz ne contient aucune question.</p>
        {onClose && <button className="sq-btn sq-btn-secondary" onClick={onClose}>Retour</button>}
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const options: Reponse[] = Array.isArray((currentQuestion as any).options)
    ? (currentQuestion as any).options
    : Array.isArray((currentQuestion as any).responses)
    ? (currentQuestion as any).responses
    : [];

  const correctCount = options.filter((o) => o.bonneReponse).length;
  const isMultiple = correctCount > 1;

  const toggleAnswer = (reponseId: string) => {
    if (validated) return;
    setSelectedAnswers((prev) => {
      if (isMultiple) {
        if (prev.includes(reponseId)) return prev.filter((id) => id !== reponseId);
        return [...prev, reponseId];
      }
      return [reponseId];
    });
  };

  const handleValidate = () => {
    const correctIds = options.filter((o) => o.bonneReponse).map((o) => o.id);
    const correct = correctIds.length === selectedAnswers.length && correctIds.every((id) => selectedAnswers.includes(id));

    setIsCorrect(correct);
    if (correct) setScore((prev) => prev + 1);
    setValidated(true);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((ci) => ci + 1);
      setSelectedAnswers([]);
      setValidated(false);
      setIsCorrect(false);
    }
  };

  const handleShowResults = () => {
    setShowResultsPopup(true);
  };

  const isLastQuestion = currentIndex === questions.length - 1;

  const finish = () => {
    if (onClose) return onClose();
    // close locally and reset
    setShowResultsPopup(false);
    setValidated(false);
    setSelectedAnswers([]);
    setCurrentIndex(0);
    setScore(0);
  };

  return (
    <div className="sq-container">
      <div className="sq-header">
        <h2>{quiz.title}</h2>
        {quiz.description && <p className="sq-description">{quiz.description}</p>}
      </div>

      <div className="sq-progress-bar">
        <div className="sq-progress-fill" style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
      </div>
      <div className="sq-progress-text">
        Question {currentIndex + 1} / {questions.length}
        {isMultiple && <span className="sq-multi-hint">(plusieurs réponses possibles)</span>}
      </div>

      <div className="sq-question-card">
        <h3 className="sq-question-text">{(currentQuestion as any).text}</h3>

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
              <button key={opt.id} className={className} onClick={() => toggleAnswer(opt.id)} disabled={validated}>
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

      <div className="sq-navigation">
        {!validated ? (
          <button className="sq-btn sq-btn-primary sq-btn-center" onClick={handleValidate} disabled={selectedAnswers.length === 0}>
            Valider la réponse
          </button>
        ) : isLastQuestion ? (
          <button className="sq-btn sq-btn-submit sq-btn-center" onClick={handleShowResults}>
            Voir les résultats
          </button>
        ) : (
          <button className="sq-btn sq-btn-primary sq-btn-center" onClick={handleNext}>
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
              <button className="sq-btn sq-btn-primary" onClick={finish}>
                Terminer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentQuiz;
