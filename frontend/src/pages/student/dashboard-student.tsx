import {LogOut} from 'lucide-react';
import type { User } from '../../types/user';

interface Props {
  user: User;
  onLogout: () => void;
}


export function DashboardStudent({ user, onLogout }: Props) {
  return (
    <>
      <h1> Bienvenue dans la space Etudiant</h1>
      <button onClick={onLogout} className="logout-btn">
          <LogOut size={20} /> Déconnexion
        </button>
    </>
  );
}