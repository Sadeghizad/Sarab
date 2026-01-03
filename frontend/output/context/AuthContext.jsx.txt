import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('roya_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const signup = useCallback((email, password, name) => {
    return new Promise((resolve) => {
      // Mock signup API call
      setTimeout(() => {
        const newUser = {
          id: 'user_' + Date.now(),
          email,
          name: name || email.split('@')[0],
          createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('roya_user', JSON.stringify(newUser));
        setCurrentUser(newUser);
        resolve({ success: true });
      }, 1000);
    });
  }, []);

  const login = useCallback((email, password) => {
    return new Promise((resolve) => {
      // Mock login API call
      setTimeout(() => {
        const mockUser = {
          id: 'user_123',
          email,
          name: email.split('@')[0],
          createdAt: new Date().toISOString()
        };
        
        localStorage.setItem('roya_user', JSON.stringify(mockUser));
        setCurrentUser(mockUser);
        resolve({ success: true });
      }, 800);
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('roya_user');
    setCurrentUser(null);
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}