import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../../config/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('mpsa_admin_token') || null);
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('mpsa_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(() => Boolean(localStorage.getItem('mpsa_admin_token')));
  const [error, setError] = useState('');

  const logout = useCallback(() => {
    setAdminToken(null);
    setAdminUser(null);
    localStorage.removeItem('mpsa_admin_token');
    localStorage.removeItem('mpsa_admin_user');
  }, []);

  useEffect(() => {
    if (adminToken) {
      localStorage.setItem('mpsa_admin_token', adminToken);
    } else {
      localStorage.removeItem('mpsa_admin_token');
    }
  }, [adminToken]);

  useEffect(() => {
    if (adminUser) {
      localStorage.setItem('mpsa_admin_user', JSON.stringify(adminUser));
    } else {
      localStorage.removeItem('mpsa_admin_user');
    }
  }, [adminUser]);

  // Verify token validity with backend on initial mount
  useEffect(() => {
    if (!adminToken) {
      setVerifying(false);
      return;
    }

    let active = true;
    async function verifySession() {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${adminToken}` }
        });
        if (!active) return;
        if (res.status === 401) {
          logout();
        } else if (res.ok) {
          const data = await res.json();
          if (data?.admin) setAdminUser(data.admin);
        }
      } catch {
        // Keep current session if network temporarily unavailable
      } finally {
        if (active) setVerifying(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, [adminToken, logout]);

  const login = async (identifier, password) => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: identifier, password })
      });

      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(
          data.message ||
            (res.status >= 500
              ? 'Backend server or database is currently unavailable. Verify server deployment and MongoDB Atlas credentials.'
              : 'Invalid username or password.')
        );
      }

      setAdminToken(data.token);
      setAdminUser(data.admin);
      setLoading(false);
      return { success: true };
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Invalid username or password.');
      return { success: false, message: err.message };
    }
  };

  const authFetch = useCallback(
    async (url, options = {}) => {
      const headers = {
        ...options.headers,
        Authorization: `Bearer ${adminToken}`
      };

      const res = await fetch(url, { ...options, headers });

      if (res.status === 401) {
        logout();
        throw new Error('401 Unauthorized: Session expired. Please log in again.');
      }

      return res;
    },
    [adminToken, logout]
  );

  return (
    <AuthContext.Provider
      value={{
        adminToken,
        adminUser,
        isAuthenticated: Boolean(adminToken),
        loading,
        verifying,
        error,
        setError,
        login,
        logout,
        authFetch
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
