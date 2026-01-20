import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Index } from './pages/index';
import type { User } from './types/user';


export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        // On récupère l'utilisateur contenu dans l'objet de réponse
        setUser(data.user || data);
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  if (loading) return <div className="loading-screen">Chargement de l'application...</div>;

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={<Index onLoginSuccess={(u) => setUser(u)} userFromApp={user} />} 
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}