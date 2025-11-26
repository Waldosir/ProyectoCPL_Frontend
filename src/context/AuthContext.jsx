import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user data and token from localStorage on mount
    const storedToken = localStorage.getItem('jwt_token');
    const storedUser = localStorage.getItem('user_data');

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
      } catch (err) {
        // corrupted stored user data; remove it to avoid JSON.parse errors
        console.warn('AuthContext: failed to parse stored user_data, clearing invalid value', err);
        localStorage.removeItem('user_data');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData, jwtToken, rememberMe = false) => {
    setUser(userData);
    setToken(jwtToken);
    
    if (rememberMe) {
      // Save to localStorage for persistent storage
      if (jwtToken) localStorage.setItem('jwt_token', jwtToken);
      try {
        localStorage.setItem('user_data', JSON.stringify(userData ?? null));
      } catch (err) {
        console.warn('AuthContext: failed to stringify userData for localStorage', err);
      }
    } else {
      // Save to sessionStorage for session-only storage
      if (jwtToken) sessionStorage.setItem('jwt_token', jwtToken);
      try {
        sessionStorage.setItem('user_data', JSON.stringify(userData ?? null));
      } catch (err) {
        console.warn('AuthContext: failed to stringify userData for sessionStorage', err);
      }
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_data');
    sessionStorage.removeItem('jwt_token');
    sessionStorage.removeItem('user_data');
  };

  const value = {
    user,
    token,
    login,
    logout,
    loading,
    isAuthenticated: !!token || (user && user.role === 'admin')
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
