import { useEffect, useState } from 'react';
import API from '../api/axios';
import { AuthContext } from './authContextCore';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('token');
    const points = localStorage.getItem('points');
    const email = localStorage.getItem('email');

    return token ? { token, points, email, role: 'user' } : null;
  });
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(localStorage.getItem('token')));

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    const { token, points, role = 'user' } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('points', points);
    localStorage.setItem('email', email);
    localStorage.setItem('role', role);

    setUser({ token, points, email, role });
    setCheckingAuth(false);
  };

  const register = async (email, password, institution_id) => {
    await API.post('/auth/register', { email, password, institution_id });
    // After registering, automatically log them in
    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('points');
    localStorage.removeItem('email');
    localStorage.removeItem('role');
    setUser(null);
    setCheckingAuth(false);
  };

  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      Promise.resolve().then(() => {
        setCheckingAuth(false);
      });
      return undefined;
    }

    let active = true;
    Promise.resolve().then(() => {
      if (active) setCheckingAuth(true);
    });

    Promise.resolve().then(async () => {
      try {
        const res = await API.get('/auth/me');
        const verifiedUser = res.data.user;

        if (!active) return;

        localStorage.setItem('email', verifiedUser.email);
        localStorage.setItem('points', verifiedUser.points);
        localStorage.setItem('role', verifiedUser.role || 'user');

        setUser({
          token,
          email: verifiedUser.email,
          points: verifiedUser.points,
          role: verifiedUser.role || 'user',
        });
      } catch {
        if (active) logout();
      } finally {
        if (active) setCheckingAuth(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  if (checkingAuth) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
