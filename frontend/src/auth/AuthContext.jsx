import { createContext, useContext, useEffect, useState } from "react";
import { loginClient, registerClient, getCurrentUser, logoutClient } from "../api/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const login = async (email, password) => {
    const data = await loginClient({ email, password });
    localStorage.setItem("access_token", data.access_token);
    
    const userData = await getCurrentUser();
    setUser(userData);
    
    return userData;
  };

  const register = async (userData) => {
    const data = await registerClient(userData);
    return data;
  };

  const logout = () => {
    logoutClient();
    setUser(null);
  };

  const loadUser = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setLoadingAuth(false);
        return;
      }

      const userData = await getCurrentUser();
      setUser(userData);
    } catch (error) {
      logoutClient();
      setUser(null);
    } finally {
      setLoadingAuth(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loadingAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}