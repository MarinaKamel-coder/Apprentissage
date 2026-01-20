import { useState } from 'react';
import { Moon, Sun, Globe, TrendingUp, Search, Clock, Users, MessageSquare, ThumbsUp, Star, X } from 'lucide-react';
import { SignInForm } from '../components/SignInForm';
import { SignUpForm } from '../components/SignUpForm';
import { DashboardStudent } from './student/dashboard-student';
import { DashboardTeacher } from './teacher/dashboard-teacher';
import type { User } from '../types/user';
import { Role } from '../types/role';
import '../style/index.css';


interface IndexProps {
  onLoginSuccess: (user: User | null) => void;
  userFromApp: User | null;
}

export function Index({ onLoginSuccess, userFromApp }: IndexProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(null);
  const [userType, setUserType] = useState<'student' | 'teacher'>('student');
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [searchQuery, setSearchQuery] = useState('');

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    onLoginSuccess(null); 
  };

  // --- LOGIQUE DE REDIRECTION (Vérifie le rôle de userFromApp) ---
  if (userFromApp) {
    if (userFromApp.role === Role.ETUDIANT) {
      return <DashboardStudent user={userFromApp} onLogout={handleLogout} />;
    }
    if (userFromApp.role === Role.ENSEIGNANT) {
      return <DashboardTeacher user={userFromApp} onLogout={handleLogout} />;
    }
  }

  // --- DONNÉES STATIQUES ---
  const trendingCourses = [ 
    { id: 1, title: 'Introduction à React et TypeScript', instructor: 'Marie Dubois', students: 1234, duration: '8 heures', image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80', category: 'Développement Web' }, 
    { id: 2, title: 'Maîtriser Node.js et Express', instructor: 'Jean Martin', students: 987, duration: '12 heures', image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=800&q=80', category: 'Backend' }, 
    { id: 3, title: 'Design UI/UX avec Figma', instructor: 'Sophie Laurent', students: 756, duration: '6 heures', image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80', category: 'Design' }, 
    { id: 4, title: 'Python pour Data Science', instructor: 'Pierre Rousseau', students: 1456, duration: '15 heures', image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80', category: 'Data Science' }, 
  ]; 

  const comments = [ 
    { id: 1, user: 'Alice Bernard', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80', course: 'Introduction à React et TypeScript', comment: 'Excellente formation ! Les explications sont claires.', rating: 5, likes: 24, date: '2 jours' }, 
    { id: 2, user: 'Lucas Dupont', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80', course: 'Python pour Data Science', comment: 'Formation complète avec beaucoup d\'exemples concrets.', rating: 5, likes: 32, date: '1 semaine' }, 
  ];

  return (
    <div className="page">
      {/* HEADER */}
      <header className="header">
        <div className="header-container">
          <div className="logo-container"> 
            <img src="/assets/logo.jpg" alt="ApprentisSage" /> 
            <span className="logo-text"> 
              <span className="text-green">Apprentis</span> 
              <span className="text-blue">Sage</span> 
            </span> 
          </div>

          <div className="search-wrapper">
             <Search className="search-icon" /> 
             <input 
               className="search-input" 
               type="text" 
               placeholder="Rechercher des cours..." 
               value={searchQuery} 
               onChange={(e) => setSearchQuery(e.target.value)} 
             /> 
          </div>

          <div className="actions">
            <button onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}>
              <Globe /> {language.toUpperCase()}
            </button>
            <button onClick={toggleDarkMode}>
              {darkMode ? <Sun /> : <Moon />}
            </button>
            <button onClick={() => setAuthMode('signin')}>Se connecter</button>
            <button className="primary" onClick={() => setAuthMode('signup')}>S'inscrire</button>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="main">
        <section className="section">
          <h2><TrendingUp /> Cours en tendance</h2>
          <div className="grid">
            {trendingCourses
              .filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
              .map(c => (
                <div key={c.id} className="card">
                  <img src={c.image} alt={c.title} className="card-image" />
                  <h3>{c.title}</h3>
                  <p>{c.instructor}</p>
                  <div className="meta">
                    <span><Users size={16} /> {c.students}</span>
                    <span><Clock size={16} /> {c.duration}</span>
                  </div>
                </div>
              ))}
          </div>
        </section>

        <section className="section">
          <h2><MessageSquare /> Avis des étudiants</h2>
          <div className="grid">
            {comments.map(c => (
              <div key={c.id} className="card comment-card">
                <div className="comment-header">
                  <img src={c.avatar} alt={c.user} className="avatar" />
                  <strong>{c.user}</strong>
                  <span className="comment-date">{c.date}</span>
                </div>
                <p>{c.comment}</p>
                <div className="meta">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className={i < c.rating ? 'star active' : 'star'} />
                  ))}
                  <span><ThumbsUp size={16} /> {c.likes}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* MODAL AUTH */}
      {authMode && (
        <div className="modal-overlay">
          <div className={`modal ${userType === 'student' ? 'border-student' : 'border-teacher'}`}>
            <button type='button' className="close" title='Le X button' onClick={() => setAuthMode(null)}><X /></button>

            <div className="tabs">
              <button 
                className={userType === 'student' ? 'active student' : ''} 
                onClick={() => setUserType('student')}
              >Apprenti</button>
              <button 
                className={userType === 'teacher' ? 'active teacher' : ''} 
                onClick={() => setUserType('teacher')}
              >Enseignant</button>
            </div>

            {authMode === 'signin' ? (
              <SignInForm
                userType={userType}
                onSwitch={() => setAuthMode('signup')}
                onSuccess={(user) => {
                  onLoginSuccess(user); 
                  setAuthMode(null);
                }}
              />
            ) : (
              <SignUpForm
                userType={userType}
                onSwitch={() => setAuthMode('signin')}
                onSuccess={() => {
                  alert("Inscription réussie ! Veuillez vous connecter pour accéder à votre espace.");
                  setAuthMode('signin');
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-column">
            <div className="footer-logo">
              <img src="/assets/logo.jpg" alt="Logo" className="logo-footer" />
              <span>ApprentisSage</span>
            </div>
            <p className="footer-slogan">Votre <span className="green">apprentissage</span> nous tient à cœur</p>
          </div>
          <div className="footer-column">
            <h3>Liens rapides</h3>
            <ul>
              <li>À propos</li><li>Cours</li><li>Enseignants</li><li>Contact</li>
            </ul>
          </div>
          <div className="footer-column">
            <h3>Catégories</h3>
            <ul>
              <li>Développement Web</li><li>Data Science</li><li>Design</li><li>Business</li>
            </ul>
          </div>
          <div className="footer-column">
            <h3>Légal</h3>
            <ul>
              <li>Conditions d'utilisation</li><li>Politique de confidentialité</li><li>Cookies</li><li>Mentions légales</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© 2026 ApprentisSage. Tous droits réservés.</div>
      </footer>
    </div>
  );
}