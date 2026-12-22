import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedMap, setSavedMap] = useState({}); // { [careerId]: savedRowId }

  const refreshSaved = useCallback(async () => {
    try {
      const { data } = await api.get("/saved-careers");
      const map = {};
      data.forEach((row) => {
        if (row.career?.id) map[row.career.id] = row.id;
      });
      setSavedMap(map);
    } catch {
      setSavedMap({});
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }
    api.get("/user/profile")
      .then((r) => {
        setUser(r.data);
        return refreshSaved();
      })
      .catch(() => {
        localStorage.removeItem("token");
        setSavedMap({});
      })
      .finally(() => setLoading(false));
  }, [refreshSaved]);

  const finish = (data) => {
    localStorage.setItem("token", data.token);
    setUser(data.user);
    refreshSaved();
    return data.user;
  };

  const login = async (email, password) => finish((await api.post("/auth/login", { email, password })).data);
  const register = async (payload) => finish((await api.post("/auth/register", payload)).data);
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setSavedMap({});
  };

  const toggleSaveCareer = useCallback(async (careerId) => {
    const existingSavedId = savedMap[careerId];
    if (existingSavedId) {
      await api.delete(`/saved-careers/${existingSavedId}`);
      setSavedMap((prev) => {
        const next = { ...prev };
        delete next[careerId];
        return next;
      });
      return false;
    }
    const { data } = await api.post("/saved-careers", { career_id: careerId });
    setSavedMap((prev) => ({ ...prev, [careerId]: data.id }));
    return true;
  }, [savedMap]);

  return (
    <AuthCtx.Provider value={{ user, setUser, loading, login, register, logout, savedMap, refreshSaved, toggleSaveCareer }}>
      {children}
    </AuthCtx.Provider>
  );
}
