import React, { useState } from "react";
import { Mail, Phone, MessageCircle, Send, HelpCircle, BookOpen, Video } from "lucide-react";
import type { User } from '../../types/user';
import "../../style/support.css";

interface Props {
  user: User;
  onBack: () => void;
}

export function Support({ user, onBack }: Props) {
  const [formData, setFormData] = useState({
    subject: "",
    category: "technique",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Message envoyé ! Nous vous répondrons bientôt à ${user.email}`);
    setFormData({ subject: "", category: "technique", message: "" });
  };

  const faqs = [
    {
      question: "Comment réinitialiser mon mot de passe ?",
      answer: "Cliquez sur 'Mot de passe oublié' sur la page de connexion et suivez les instructions envoyées par email."
    },
    {
      question: "Comment accéder à mes cours ?",
      answer: "Connectez-vous et cliquez sur l'onglet 'Cours' dans le menu principal pour voir tous vos cours."
    },
    {
      question: "Puis-je télécharger les vidéos de cours ?",
      answer: "Les vidéos ne sont pas téléchargeables pour des raisons de droits d'auteur, mais vous pouvez les visionner en illimité."
    },
    {
      question: "Comment contacter un enseignant ?",
      answer: "Utilisez le système de messagerie intégré disponible sur la page de chaque cours."
    },
    {
      question: "Y a-t-il une application mobile ?",
      answer: "Oui, notre application est disponible sur iOS et Android. Recherchez 'ApprentisSage' dans votre store."
    }
  ];

  const resources = [
    {
      icon: <BookOpen size={24} />,
      title: "Documentation",
      description: "Guide complet d'utilisation de la plateforme",
      link: "#"
    },
    {
      icon: <Video size={24} />,
      title: "Tutoriels vidéo",
      description: "Vidéos explicatives pas à pas",
      link: "#"
    },
    {
      icon: <MessageCircle size={24} />,
      title: "Forum communautaire",
      description: "Posez vos questions à la communauté",
      link: "#"
    }
  ];

  return (
    <div className="support-container">
      {/* HEADER */}
      <header className="support-header">
        <button onClick={onBack} className="back-btn">
          ← Retour au tableau de bord
        </button>
        <h1>Centre d'aide et support</h1>
        <p>Nous sommes là pour vous aider</p>
      </header>

      <div className="support-content">
        {/* CONTACT RAPIDE */}
        <section className="contact-methods">
          <h2>Contactez-nous</h2>
          <div className="contact-grid">
            <div className="contact-card">
              <Mail size={32} />
              <h3>Email</h3>
              <p>support@apprentissage.com</p>
              <span className="response-time">Réponse sous 24h</span>
            </div>
            <div className="contact-card">
              <Phone size={32} />
              <h3>Téléphone</h3>
              <p>+1 (555) 123-4567</p>
              <span className="response-time">Lun-Ven 9h-18h</span>
            </div>
            <div className="contact-card">
              <MessageCircle size={32} />
              <h3>Chat en direct</h3>
              <p>Assistance instantanée</p>
              <button className="chat-btn">Démarrer le chat</button>
            </div>
          </div>
        </section>

        {/* FORMULAIRE DE CONTACT */}
        <section className="contact-form-section">
          <h2>Envoyer un message</h2>
          <form onSubmit={handleSubmit} className="contact-form">
            <div className="form-group">
              <label htmlFor="subject">Objet</label>
              <input
                type="text"
                id="subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Ex: Problème d'accès à un cours"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Catégorie</label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="technique">Problème technique</option>
                <option value="cours">Question sur un cours</option>
                <option value="compte">Gestion de compte</option>
                <option value="paiement">Facturation et paiement</option>
                <option value="autre">Autre</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Décrivez votre problème ou votre question..."
                rows={6}
                required
              />
            </div>

            <button type="submit" className="submit-btn">
              <Send size={20} />
              Envoyer le message
            </button>
          </form>
        </section>

        {/* RESSOURCES */}
        <section className="resources-section">
          <h2>Ressources utiles</h2>
          <div className="resources-grid">
            {resources.map((resource, index) => (
              <a href={resource.link} key={index} className="resource-card">
                <div className="resource-icon">{resource.icon}</div>
                <h3>{resource.title}</h3>
                <p>{resource.description}</p>
              </a>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="faq-section">
          <h2>
            <HelpCircle size={28} />
            Questions fréquentes
          </h2>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <details key={index} className="faq-item">
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
