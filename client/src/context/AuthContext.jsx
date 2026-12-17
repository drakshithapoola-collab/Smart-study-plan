
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('auth')) || null;
    } catch {
      return null;
    }
  });

  const login = (data) => {
    localStorage.setItem('auth', JSON.stringify(data));
    setAuth(data);
  };

  const updateUser = (updatedUser) => {
    setAuth((current) => {
      if (!current) return current;

      const updatedAuth = {
        ...current,
        user: {
          ...current.user,
          ...updatedUser,
        },
      };

      localStorage.setItem('auth', JSON.stringify(updatedAuth));
      return updatedAuth;
    });
  };

  const logout = () => {
    localStorage.removeItem('auth');
    setAuth(null);
  };

  useEffect(() => {
    window.addEventListener('auth-expired', logout);

    return () => {
      window.removeEventListener('auth-expired', logout);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
