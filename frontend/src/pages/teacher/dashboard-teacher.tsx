import {LogOut} from 'lucide-react';
import type { User } from '../../types/user';

interface Props {
  user: User;
  onLogout: () => void;
}


export function DashboardTeacher({ user, onLogout }: Props) {
  return (
    <>
      <h1> Bienvenue dans la space Enseignant</h1>
      <button onClick={onLogout} className="logout-btn">
          <LogOut size={20} /> Déconnexion
        </button>
    </>
  );
}