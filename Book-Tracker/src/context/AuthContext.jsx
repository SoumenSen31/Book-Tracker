import { createContext, useContext, useState, useEffect } from "react";
import request from "../api/client";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [streak, setStreak] = useState(null);

  useEffect(() => {
    if (!token) {
      setStreak(null);
      return;
    }
    request("/auth/me", { token })
      .then((u) => {
        setStreak(u.streak);
        setUser((prev) => (prev ? { ...prev, isPro: u.isPro } : prev));
      })
      .catch(() => {});
  }, [token]);

  const persist = (data) => {
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  };

  const signup = async (name, email, password) => {
    setLoading(true);
    setError("");
    try {
      const data = await request("/auth/signup", {
        method: "POST",
        body: { name, email, password },
      });
      persist(data);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    setError("");
    try {
      const data = await request("/auth/login", {
        method: "POST",
        body: { email, password },
      });
      persist(data);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const upgrade = async () => {
    const updated = await request("/auth/upgrade", { method: "PATCH", token });
    setUser((prev) => {
      const next = { ...prev, isPro: updated.isPro };
      localStorage.setItem("user", JSON.stringify(next));
      return next;
    });
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider
      value={{ token, user, loading, error, streak, setStreak, signup, login, logout, upgrade }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);