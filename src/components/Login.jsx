import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login({ onSwitch, theme, toggleTheme }) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const err = {};

    if (!email.trim()) {
      err.email = "Email is required";
    } else if (!email.includes("@")) {
      err.email = "Invalid email format";
    }

    if (!password) {
      err.password = "Password is required";
    } else if (password.length < 6) {
      err.password = "Password must be at least 6 characters";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;

    const success = login(email, password);
    if (success) {
      setEmail("");
      setPassword("");
      setErrors({});
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className={`auth-container ${theme}`}>
      <div className="auth-left">
        <h1>Trackify</h1>
        <p>Smart expense tracking for modern users. Take control of your money.</p>
      </div>

      <div className="auth-right">
        <div className="auth-page-toggle">
          <button
            type="button"
            className="auth-theme-toggle"
            onClick={toggleTheme}
          >
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        <div className="auth-card">
          <h2>Sign in</h2>

          <div className="form-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: "" }));
              }}
              onKeyDown={handleKeyDown}
              className={errors.email ? "input-error" : ""}
            />
            <div className="error">{errors.email && `*${errors.email}`}</div>
          </div>

          <div className="form-group">
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
                }}
                onKeyDown={handleKeyDown}
                className={errors.password ? "input-error" : ""}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <div className="error">{errors.password && `*${errors.password}`}</div>
          </div>

          <button className="btn" onClick={handleLogin}>
            Login
          </button>

          <div className="switch">
            No account? <span onClick={onSwitch}>Create one</span>
          </div>
        </div>
      </div>
    </div>
  );
}