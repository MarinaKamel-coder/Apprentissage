import React, { useState } from 'react';
// On retire ReactMarkdown si on utilise un éditeur visuel
import { FileText, PlayCircle, ClipboardList } from 'lucide-react';
import type { Lecon } from '../types/lecon';
import { StudentQuiz } from './StudentQuiz';
import '../style/CoursesPage.css';

interface LeconViewProps {
  lecon: Lecon;
}

export const LeconView: React.FC<LeconViewProps> = ({ lecon }) => {
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <div className="lecon-viewer-container">
      {/* Vidéo */}
      {lecon.videoUrl && (
        <div className="video-section">
          <div className="section-title"><PlayCircle size={20} /> Vidéo de cours</div>
          <iframe
            width="100%"
            height="450"
            src={lecon.videoUrl.replace("watch?v=", "embed/")}
            title="Lesson Video"
            frameBorder="0"
            allowFullScreen
          ></iframe>
        </div>
      )}

      {/* Contenu Détaillé */}
      <div className="lecon-body-section">
        <div className="section-title"><FileText size={20} /> Support de cours</div>

        {/* On utilise une div avec dangerouslySetInnerHTML pour appliquer les couleurs/tailles */}
        <div
          className="lecon-body-render ql-editor" // ql-editor permet de garder les styles de Quill
          dangerouslySetInnerHTML={{ __html: lecon.body || "<i>Aucun contenu pour cette leçon.</i>" }}
        />
      </div>

      {/* Quiz de la leçon */}
      {lecon.quizId && (
        <div style={{ marginTop: "2rem" }}>
          {!showQuiz ? (
            <button
              onClick={() => setShowQuiz(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.85rem 1.5rem",
                backgroundColor: "#059669",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "background-color 0.2s",
                width: "100%",
                justifyContent: "center",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#047857")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#059669")}
            >
              <ClipboardList size={20} />
              Passer le quiz de cette leçon
            </button>
          ) : (
            <div style={{
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "1rem",
              backgroundColor: "#f9fafb",
            }}>
              <StudentQuiz
                quizId={lecon.quizId}
                onClose={() => setShowQuiz(false)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
