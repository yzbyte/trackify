import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  });

  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  const login = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      showNotification("Email and password are required.", "error");
      return false;
    }

    const raw = localStorage.getItem(normalizedEmail);
    const stored = raw ? JSON.parse(raw) : null;

    if (stored && stored.password === password) {
      setUser(stored);
      localStorage.setItem("user", JSON.stringify(stored));
      showNotification("Login successfully.", "success");
      return true;
    }

    showNotification("Email or password is incorrect.", "error");
    return false;
  };

  const register = (email, data) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (localStorage.getItem(normalizedEmail)) {
      showNotification("Email is already registered.", "error");
      return false;
    }

    const newUser = {
      ...data,
      email: normalizedEmail,
      expenses: data.expenses || [],
    };

    localStorage.setItem(normalizedEmail, JSON.stringify(newUser));
    showNotification("Create account successfully.", "success");
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        notification,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};