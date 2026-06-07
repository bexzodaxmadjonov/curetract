import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('mrms_token');
    const savedUser = localStorage.getItem('mrms_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = (tokenVal, userData) => {
    localStorage.setItem('mrms_token', tokenVal);
    localStorage.setItem('mrms_user', JSON.stringify(userData));
    setToken(tokenVal);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('mrms_token');
    localStorage.removeItem('mrms_user');
    setToken(null);
    setUser(null);
  };

  const isAdmin        = user?.role === 'admin';
  const isClinician    = user?.role === 'clinician';
  const isReceptionist = user?.role === 'receptionist';
  const isClinical     = isAdmin || isClinician; // can manage diagnoses & edit patients

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAdmin, isClinician, isReceptionist, isClinical, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
