import { selectors, useApp, actions } from '../lib/store';

// Authentication state is backed by the Laravel session.
export function AuthProvider({ children }) {
  return children;
}

export function useAuth() {
  const state = useApp();
  const user = selectors.user(state);
  return {
    user,
    token: null,
    loading: !state.hydrated,
    isAuthed: Boolean(user),
    isAdmin: user?.role === 'admin',
    login: actions.login,
    register: actions.register,
    logout: actions.logout,
    updateProfile: actions.updateProfile,
    refreshUser: async () => user,
  };
}
