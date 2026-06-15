import { create } from 'zustand';
import { User } from '../types';
import { getUsers, setCurrentUser, getCurrentUser, clearCurrentUser } from '../utils/storage';

interface AuthState {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,

  login: async (username: string, password: string) => {
    const users = getUsers() as User[];
    const foundUser = users.find(
      (u) => u.username === username && u.password === password
    );
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      setCurrentUser(userWithoutPassword);
      set({ user: userWithoutPassword as User });
      return true;
    }
    return false;
  },

  logout: () => {
    clearCurrentUser();
    set({ user: null });
  },

  checkAuth: () => {
    const currentUser = getCurrentUser() as User | null;
    if (currentUser) {
      set({ user: currentUser });
    }
  },
}));
