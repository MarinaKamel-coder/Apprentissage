import { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import { signIn } from '../services/api';
import type { User } from '../types/user';
import { Role } from '../types/role'; 


interface Props {
  userType: 'student' | 'teacher';
  onSwitch: () => void;
  onSuccess: (user: User) => void;
}

export function SignInForm({ userType, onSwitch, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const user = await signIn({ email, password });
      const expectedRole = userType === 'student' ? Role.ETUDIANT : Role.ENSEIGNANT;
      // Vérifier si le rôle retourné par l'API correspond
      if (user.role !== expectedRole) {
        setError(`Accès refusé. Ce compte appartient à un ${user.role}.`);
        return; 
      }
      localStorage.setItem('user', JSON.stringify(user));
      onSuccess(user);
    } catch {
      setError('Email ou mot de passe incorrect');
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Connexion</h2>
      {error && <div className="error">{error}</div>}

      <div className="input-group">
        <Mail />
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>

      <div className="input-group">
        <Lock />
        <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
      </div>

      <button type="submit">Se connecter</button>
      <p>Pas encore de compte ? <span onClick={onSwitch}>Créer un compte</span></p>
    </form>
  );
}
