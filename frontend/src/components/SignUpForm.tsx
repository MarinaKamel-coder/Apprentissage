import { useState } from 'react';
import { Mail, Lock, User } from 'lucide-react';
import { signUp } from '../services/api';
import type { User as UserType } from '../types/user';
import { Role } from '../types/role';
import { signIn } from '../services/api';


interface Props {
  userType: 'student' | 'teacher';
  onSwitch: () => void;
  onSuccess: (user: UserType) => void;
}



export function SignUpForm({ userType, onSwitch, onSuccess }: Props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [errorMessage , setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErrorMessage('Les mots de passe ne correspondent pas');
      return;
    }

    try {
      const user = await signUp({
        firstName,
        lastName,
        email,
        password,
        confirmPassword,
        role: userType === 'student' ? Role.ETUDIANT : Role.ENSEIGNANT,
      });

      const loggedInUser = await signIn({ email, password });

      localStorage.setItem('user', JSON.stringify(loggedInUser));
      onSuccess(loggedInUser);
    } catch (err: any) {
      console.error("Détails de l'erreur:", err);
      setErrorMessage(err.message || "Erreur lors de l'inscription");
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>Créer un compte</h2>
      {error && <div className="error">{error}</div>}

      <div className="input-group">
        <User />
        <input placeholder="Prénom" value={firstName} onChange={e => setFirstName(e.target.value)} required />
      </div>

      <div className="input-group">
        <User />
        <input placeholder="Nom" value={lastName} onChange={e => setLastName(e.target.value)} required />
      </div>

      <div className="input-group">
        <Mail />
        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>

      <div className="input-group">
        <Lock />
        <input type="password" placeholder="Mot de passe" value={password} onChange={e => setPassword(e.target.value)} required />
      </div>

      <div className="input-group">
        <Lock />
        <input type="password" placeholder="Confirmer le mot de passe" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
      </div>

      <button type="submit">S'inscrire</button>
      <p className= "finForm">Déjà un compte ? <span className='echangeCompte' onClick={onSwitch}>Se connecter</span></p>

        {errorMessage && (
        <div className="quiz-error">
          {errorMessage}
        </div>
        )}
    </form>
  );
}
