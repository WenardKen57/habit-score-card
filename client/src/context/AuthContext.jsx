import { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { fetchMe, loginAccount, logoutAccount, registerAccount } from "../api/auth.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function register(body) {
    const me = await registerAccount(body);
    setUser(me);
    return me;
  }

  async function login(body) {
    const me = await loginAccount(body);
    setUser(me);
    return me;
  }

  async function logout() {
    await logoutAccount();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, ready, setUser, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return value;
}

export function RequireAuth({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p role="status">Checking your session.</p>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p role="status">Checking your session.</p>;
  if (user) return <Navigate to="/" replace />;
  return children;
}
