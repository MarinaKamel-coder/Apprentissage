import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Globe, TrendingUp, Search, Clock, Users, MessageSquare, ThumbsUp, Star, X } from 'lucide-react';
import { SignInForm } from '../components/SignInForm';
import { SignUpForm } from '../components/SignUpForm';
import type { User } from '../types/user';
import { API_BASE_URL, GUEST_JWT } from '../config';
import '../style/index.css';

interface IndexProps {
  onLoginSuccess: (user: User | null) => void;
  userFromApp: User | null;
  onLogout: () => void;
}

export function Index({ onLoginSuccess, userFromApp, onLogout }: IndexProps) {
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | null>(null);
  const [userType, setUserType] = useState<'student' | 'teacher'>('student');
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [searchQuery, setSearchQuery] = useState('');
  const [courses, setCourses] = useState<any[]>([]);
  const [formations, setFormations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

const toggleDarkMode = () => {
  const html = document.documentElement;
  if (html.getAttribute('data-theme') === 'dark') {
    html.removeAttribute('data-theme');
    setDarkMode(false);
  } else {
    html.setAttribute('data-theme', 'dark');
    setDarkMode(true);
  }
};


  const handleAuthSuccess = (user: User) => {
    onLoginSuccess(user);
    setAuthMode(null);
    navigate('/dashboard');
  };

  // --------------------------
  // FETCH COURSES & FORMATIONS
  // --------------------------
  useEffect(() => {
    let mounted = true;

    const fetchCatalogue = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/inscriptions/catalogue`, {
          headers: {
            Authorization: `Bearer ${GUEST_JWT}`,
          },
        });

        if (!res.ok) throw new Error('Erreur lors du chargement du catalogue');

        const data = await res.json();
        if (!mounted) return;

        // Sort by number of inscriptions (descending)
        const sortedCourses = (data.cours || []).sort(
          (a: any, b: any) => (b.inscriptions || 0) - (a.inscriptions || 0)
        );
        const sortedFormations = (data.formations || []).sort(
          (a: any, b: any) => (b.inscriptions || 0) - (a.inscriptions || 0)
        );

        setCourses(sortedCourses);
        setFormations(sortedFormations);
      } catch (err) {
        console.error(err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchCatalogue();
    return () => {
      mounted = false;
    };
  }, []);

  // --------------------------
  // STATIC COMMENTS
  // --------------------------
  const comments = [
    {
      id: 1,
      user: 'Alice Bernard',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
      course: 'Introduction à React et TypeScript',
      comment: 'Excellente formation ! Les explications sont claires.',
      rating: 5,
      likes: 24,
      date: '2 jours',
    },
    {
      id: 2,
      user: 'Lucas Dupont',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80',
      course: 'Python pour Data Science',
      comment: 'Formation complète avec beaucoup d\'exemples concrets.',
      rating: 5,
      likes: 32,
      date: '1 semaine',
    },
  ];

  // --------------------------
  // RENDER
  // --------------------------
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
            <button onClick={toggleDarkMode}>{darkMode ? <Sun /> : <Moon />}</button>
            <button onClick={() => setAuthMode('signin')}>Se connecter</button>
            <button className="primary" onClick={() => setAuthMode('signup')}>
              S'inscrire
            </button>
          </div>
        </div>
      </header>

      {/* MAIN */}
      <main className="main">
        {/* COURSES */}
        <section className="section">
          <h2><TrendingUp /> Cours en tendance</h2>
          <div className="grid">
            {loading ? (
              <p>Chargement...</p>
            ) : (
              courses
                  .filter((c) => c.title.toLowerCase().includes(searchQuery.toLowerCase()))
                  .slice(0, 9) // <- limit to 10
                  .map((c) => (
                    <div key={c.id} className="card">
                    <img
                      src={c.ImageUrl ? `${API_BASE_URL}${c.ImageUrl}` : '/assets/default-course.jpg'}
                      alt={c.title}
                      className="card-image"
                    />
                    <h3>{c.title}</h3>
                    <p>{c.teacher?.firstName} {c.teacher?.lastName}</p>
                    <div className="meta">
                      <span><Users size={16} /> {c.studentCount}</span>
                      <span><Clock size={16} /> {c.duration || 'N/A'}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        </section>

        {/* FORMATIONS */}
        <section className="section">
          <h2><TrendingUp /> Formations populaires</h2>
              <div className="grid">
              {loading ? (
                <p>Chargement...</p>
              ) : (
                formations
                  .filter((f) =>
                    f.title.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .sort((a, b) => (b.inscriptions || 0) - (a.inscriptions || 0))
                  .slice(0, 9)
                  .map((f) => (
                    <div key={f.id} className="card">
                      <img
                        src={f.ImageUrl ? `${API_BASE_URL}${f.ImageUrl}` : '/assets/default-course.jpg'}
                        alt={f.title}
                        className="card-image"
                      />
                      <h3>{f.title}</h3>
                      <p>{f.teacher?.firstName} {f.teacher?.lastName}</p>
                      <div className="meta">
                        <span><Users size={16} /> {f.studentCount || 0}</span>
                        <span><Clock size={16} /> {f.duration || 'N/A'}</span>
                      </div>
                    </div>
                  ))
              )}
          </div>
        </section>

        {/* COMMENTS */}
        <section className="section">
          <h2><MessageSquare /> Avis des étudiants</h2>
          <div className="grid">
            {comments.map((c) => (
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

      {/* AUTH MODAL */}
      {authMode && (
        <div className="modal-overlay">
          <div className={`modal ${userType === 'student' ? 'border-student' : 'border-teacher'}`}>
            <button type="button" className="close" title="Le X button" onClick={() => setAuthMode(null)}>
              <X />
            </button>

            <div className="tabs">
              <button
                className={userType === 'student' ? 'active student' : ''}
                onClick={() => setUserType('student')}
              >
                Apprenti
              </button>
              <button
                className={userType === 'teacher' ? 'active teacher' : ''}
                onClick={() => setUserType('teacher')}
              >
                Enseignant
              </button>
            </div>

            {authMode === 'signin' ? (
              <SignInForm userType={userType} onSwitch={() => setAuthMode('signup')} onSuccess={handleAuthSuccess} />
            ) : (
              <SignUpForm userType={userType} onSwitch={() => setAuthMode('signin')} onSuccess={handleAuthSuccess} />
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-grid">
          <div className="footer-column">
            <div className="footer-logo">
              <img src="/assets/logo.jpg" alt="Logo" className="logo-footer" />
              <span>ApprentisSage</span>
            </div>
            <p className="footer-slogan">
              Votre <span className="green">apprentissage</span> nous tient à cœur
            </p>
          </div>
          <div className="footer-column">
            <h3>Liens rapides</h3>
            <ul>
              <li>À propos</li>
              <li>Cours</li>
              <li>Enseignants</li>
              <li>Contact</li>
            </ul>
          </div>
          <div className="footer-column">
            <h3>Catégories</h3>
            <ul>
              <li>Développement Web</li>
              <li>Data Science</li>
              <li>Design</li>
              <li>Business</li>
            </ul>
          </div>
          <div className="footer-column">
            <h3>Légal</h3>
            <ul>
              <li>Conditions d'utilisation</li>
              <li>Politique de confidentialité</li>
              <li>Cookies</li>
              <li>Mentions légales</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© 2026 ApprentisSage. Tous droits réservés.</div>
      </footer>
    </div>
  );
}
