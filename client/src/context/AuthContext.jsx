import { useEffect, useState } from 'react';
import { api } from '../api/client';
import AuthContext from './authValue';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load, ask the server whether the cookie is still valid
  useEffect(() => {
    api('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // path is '/auth/login' or '/auth/register'
  const signIn = async (path, body) => setUser((await api(path, { method: 'POST', body })).data.user);
  const logout = async () => {
    await api('/auth/logout', { method: 'POST' });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, signIn, logout }}>{children}</AuthContext.Provider>
  );
}