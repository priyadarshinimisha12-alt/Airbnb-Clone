import { createContext, useContext, useState, useEffect } from "react";
import { fetchCurrentUser, loginUser, registerUser } from "../services/authService";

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
        if (active && err.response?.status === 401) {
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

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    localStorage.setItem("airbnb_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await registerUser({ name, email, password });
    localStorage.setItem("airbnb_user", JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("airbnb_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        register,
        logout,
        isAuthenticated: !!user?.token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
