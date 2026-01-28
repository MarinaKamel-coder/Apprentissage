import type { User } from './user';

export interface DashboardStudentProps {
  user: User;
  onLogout: () => void;
}
