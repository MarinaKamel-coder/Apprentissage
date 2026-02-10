import React, { useState, useEffect } from "react";
import { Mail, Send, HelpCircle, ArrowLeft, MessageSquare, AtSign } from "lucide-react";
import type { User } from '../types/user';
import "../style/support.css";

interface Props {
  user: User;
  onBack: () => void;
}

export function Support({ user, onBack }: Props) {
  // 1. Ajout de 'email' dans l'état initial (on peut pré-remplir avec user.email si disponible)
  const [formData, setFormData] = useState({ 
    email: user?.email || "", 
    subject: "", 
    category: "technique", 
    message: "" 
  });
  
  useEffect(() => {
    setFormData(prev => ({ ...prev, email: user?.email || "" }));
  }, [user]);

  const [isSent, setIsSent] = useState(false);

  const themeClass = user.role === "enseignant" ? "theme-sage" : "theme-student";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    
    // Simulation d'envoi
    setTimeout(() => {
      console.log("Données envoyées:", formData);
      alert(`Message envoyé de la part de ${formData.email} !`);
      setIsSent(false);
      // 2. Réinitialisation incluant le champ email
      setFormData({ email: user.email || "", subject: "", category: "technique", message: "" });
    }, 800);
  };

  const faqs = [
    { q: "Puis-je télécharger les vidéos de cours ?", a: "Les vidéos ne sont pas téléchargeables pour des raisons de droits d'auteur, mais vous pouvez les visionner en illimité." },
    { q: "Accès aux cours ?", a: "Tout est dans votre onglet 'Mes Formations'." },
    { q: "Application mobile ?", a: "Disponible sur iOS et Android." }
  ];

  return (
    <div className={`support-page ${themeClass}`}>
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>

      <div className="support-wrapper">
        <header className="glass-header">
          <button type="button" title="back" onClick={onBack} className="minimal-back">
            <ArrowLeft size={20} />
          </button>
          <div className="header-text">
            <h1>Centre d'assistance</h1>
            <p>Nous sommes là pour vous aider.</p>
          </div>
        </header>

        <main className="support-grid">
          <div className="glass-card main-form">
            <div className="card-header">
              <MessageSquare className="icon-primary" />
              <h2>Nouveau message</h2>
            </div>
            <form onSubmit={handleSubmit}>
              {/* 3. Ajout du champ Email au-dessus ou dans une ligne dédiée */}
              <div className="floating-group" style={{ marginBottom: '20px' }}>
                <input 
                  type="email" 
                  placeholder="Votre adresse courriel" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required 
                />
              </div>

              <div className="input-row">
                <div className="floating-group">
                  <input 
                    type="text" 
                    placeholder="Sujet" 
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    required 
                  />
                </div>
                <div className="floating-group">
                  <select 
                    aria-label="category"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="technique">Technique</option>
                    <option value="pedagogique">Pédagogique</option>
                    <option value="compte">Mon Compte</option>
                  </select>
                </div>
              </div>

              <textarea 
                placeholder="Comment pouvons-nous vous aider ?" 
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                required
              ></textarea>

              <button type="submit" className="glow-button" disabled={isSent}>
                <span>{isSent ? "Envoi..." : "Envoyer le message"}</span>
                <Send size={18} />
              </button>
            </form>
          </div>

          <aside className="support-sidebar">
            <div className="glass-card faq-compact">
              <div className="card-header">
                <HelpCircle className="icon-primary" />
                <h2>FAQ</h2>
              </div>
              <div className="faq-mini-list">
                {faqs.map((item, i) => (
                  <details key={i}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>

            <div className="glass-card contact-pill">
              <div className="pill-content">
                <Mail size={20} />
                <span>support@apprentissage.com</span>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}