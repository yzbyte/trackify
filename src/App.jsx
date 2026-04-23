import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./components/Login";
import Register from "./components/Register";
import Dashboard from "./components/Dashboard";
import "./App.css";

function AppContent({ theme, toggleTheme }) {
  const { user, notification } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  return (
    <>
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      {!user ? (
        isLogin ? (
          <Login
            onSwitch={() => setIsLogin(false)}
            theme={theme}
            toggleTheme={toggleTheme}
          />
        ) : (
          <Register
            onSwitch={() => setIsLogin(true)}
            theme={theme}
            toggleTheme={toggleTheme}
          />
        )
      ) : (
        <Dashboard theme={theme} toggleTheme={toggleTheme} />
      )}
    </>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("theme") || "dark";
  });

  useEffect(() => {
    localStorage.setItem("theme", theme);
    document.body.classList.toggle("light-body", theme === "light");
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <AuthProvider>
      <AppContent theme={theme} toggleTheme={toggleTheme} />
    </AuthProvider>
  );
}