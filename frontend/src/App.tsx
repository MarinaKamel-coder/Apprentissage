import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Index } from './pages/index';
import { DashboardStudent } from './pages/student/dashboard-student';
import { DashboardTeacher } from './pages/teacher/dashboard-teacher';
import { CoursDetailPage } from './pages/student/CoursDetailPage';
import { FormationDetailPage } from './pages/student/FormationDetailPage';
import type { User } from './types/user';
import { Role } from './types/role';
import { CoursesPage } from './pages/teacher/CoursesPage';
import { Support } from './pages/Support';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const guestUser: User = {
    id: 'guest',
    firstName: 'Visiteur',
    lastName: '',
    email: '',
    role: Role.ETUDIANT,
    createdAt: new Date().toISOString(),  
    modifiedAt: new Date().toISOString(), 
  };

  // Vérification de la session au chargement
  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        // On récupère soit data.user (si format API) soit data directement
        setUser(data.user || data);
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token'); // Si tu as un token
    setUser(null);
  };

  if (loading) return <div className="loading-screen">Chargement...</div>;

  return (
    <Router>
      <Routes>
        {/* Toujours la première page affichée */}
        <Route 
          path="/" 
          element={
            <Index 
              onLoginSuccess={(u) => setUser(u)} 
              userFromApp={user} 
              onLogout={handleLogout} 
            />
          } 
        />

        {/* Route du Dashboard avec redirection si non connecté */}
        <Route
          path="/dashboard"
          element={
            user ? (
              user.role === Role.ETUDIANT ?
                <DashboardStudent user={user} onLogout={handleLogout} /> :
                <DashboardTeacher user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Route détail d'un cours pour enseignant */}
         <Route
          path="/dashboard/cours/:id"
          element={
            user ? (
              user.role === Role.ETUDIANT ? (
                <CoursDetailPage />
              ) : user.role === Role.ENSEIGNANT ? (
                <CoursesPage />
              ) : (
                <Navigate to="/" replace />
              )
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        
        {/* Route détail d'un cours pour étudiants */}
        <Route
          path="/dashboard/cours/:id"
          element={
            user && user.role === Role.ETUDIANT ? (
              <CoursDetailPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        {/* Route détail d'une formation pour étudiants */}
        <Route
          path="/dashboard/formation/:id"
          element={
            user && user.role === Role.ETUDIANT ? (
              <FormationDetailPage />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />

        <Route
          path="/support"
          element={
            <Support 
              user={user || guestUser} 
              onBack={() => window.history.back()} 
            />
          }
        />

        {/* Redirection automatique des erreurs 404 vers l'accueil */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}