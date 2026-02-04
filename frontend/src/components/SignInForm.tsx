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
  const [loading, setLoading] = useState(false);
  const [ errorMessage , setErrorMessage ] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Appel de la fonction signIn du service API.
      // Cette fonction stocke déjà l'objet complet {user, token} dans le localStorage.
      const user = await signIn({ email, password });

      // 2. Détermination du rôle attendu selon l'onglet sélectionné (Étudiant ou Enseignant).
      const expectedRole = userType === 'student' ? Role.ETUDIANT : Role.ENSEIGNANT;

      // 3. Vérification de la cohérence du rôle retourné par la base de données.
      if (user.role !== expectedRole) {
        setErrorMessage(`Accès refusé. Ce compte appartient à un ${user.role}.`);
        setLoading(false);
        return; 
      }

      // 4. Succès : On déclenche la suite (redirection vers le dashboard).
      onSuccess(user);
    } catch (err: any) {

      setErrorMessage('Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2 className={`titleName ${userType === 'student' ? 'student-text' : 'teacher-text'}`}>
        Connexion {userType === 'teacher' ? 'Enseignant' : 'Étudiant'}
      </h2>
      
      {error && <div className="error">{error}</div>}

      <div className="input-group">
        <Mail size={20} />
        <input 
          type="email" 
          placeholder="Email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          required 
          disabled={loading}
        />
      </div>

      <div className="input-group">
        <Lock size={20} />
        <input 
          type="password" 
          placeholder="Mot de passe" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          required 
          disabled={loading}
        />
      </div>

      <button type="submit" disabled={loading}>
        {loading ? 'Connexion...' : 'Se connecter'}
      </button>

      <p className= "finForm">
        Pas encore de compte ? <span className='echangeCompte' onClick={onSwitch} >Créer un compte</span>
      </p>
        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
    </form>

  );
}