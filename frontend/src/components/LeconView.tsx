import React from 'react';
// On retire ReactMarkdown si on utilise un éditeur visuel
import { FileText, PlayCircle } from 'lucide-react';
import type { Lecon } from '../types/lecon';
import '../style/teacher/CreateModal.css';

interface LeconViewProps {
  lecon: Lecon;
}

export const LeconView: React.FC<LeconViewProps> = ({ lecon }) => {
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
    </div>
  );
};