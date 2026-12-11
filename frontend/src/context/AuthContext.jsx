import { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  fetchCurrentUser,
  loginUser,
  registerUser,
  updateMyProfile,
} from "../services/authService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("airbnb_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      localStorage.removeItem("airbnb_user");
      return null;
    }
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem("airbnb_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("airbnb_user");
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    const syncUser = async () => {
      if (!user?.token) return;
      try {
        const fresh = await fetchCurrentUser();
        if (active && fresh) {
          setUser((prev) => (prev ? { ...prev, ...fresh, token: prev.token } : null));
        }
      } catch (err) {
        if (active && (err.response?.status === 401 || err.response?.status === 403)) {
          localStorage.removeItem("airbnb_user");
          setUser(null);
        }
      }
    };
    syncUser();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password, options = {}) => {
    const data = await loginUser({ email, password });
    const userRole = data?.role || "customer";
    if (options.requiredRole && userRole !== options.requiredRole) {
      const message =
        options.requiredRole === "host"
          ? "Access denied. This login is for Property Owner (Admin) accounts."
          : "Please use the Admin Portal login for Property Owner accounts.";
      const error = new Error(message);
      error.code = "ROLE_FORBIDDEN";
      throw error;
    }
    localStorage.setItem("airbnb_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (name, email, password, accountType = "user") => {
    const data = await registerUser({ name, email, password, accountType });
    localStorage.setItem("airbnb_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const updateProfile = useCallback(async (profileData) => {
    const updated = await updateMyProfile(profileData);
    setUser((prev) => (prev ? { ...prev, ...updated, token: prev.token } : prev));
    return updated;
  }, []);

  const logout = useCallback((options = {}) => {
    localStorage.removeItem("airbnb_user");
    if (options?.redirectTo) {
      window.location.replace(options.redirectTo);
      return;
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        register,
        updateProfile,
        logout,
        isAuthenticated: !!user?.token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
