import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Register({ onSwitch, theme, toggleTheme }) {
  const { register } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    profilePic: null,
  });

  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profilePic") {
      const file = files?.[0];
      if (!file) return;

      setForm((prev) => ({ ...prev, profilePic: file }));
      setPreview(URL.createObjectURL(file));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const err = {};

    if (!form.firstName.trim()) {
      err.firstName = "First name is required";
    } else if (form.firstName.trim().length < 2) {
      err.firstName = "First name must be at least 2 characters";
    }

    if (!form.lastName.trim()) {
      err.lastName = "Last name is required";
    } else if (form.lastName.trim().length < 2) {
      err.lastName = "Last name must be at least 2 characters";
    }

    if (!form.email.trim()) {
      err.email = "Email is required";
    } else if (!form.email.includes("@")) {
      err.email = "Invalid email format";
    }

    if (!form.password) {
      err.password = "Password is required";
    } else if (form.password.length < 6) {
      err.password = "Password must be at least 6 characters";
    }

    if (!form.confirmPassword) {
      err.confirmPassword = "Please confirm your password";
    } else if (form.password !== form.confirmPassword) {
      err.confirmPassword = "Passwords do not match";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const submit = () => {
    if (!validate()) return;

    const saveUser = (profilePicValue = "") => {
      const success = register(form.email, {
        ...form,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        profilePic: profilePicValue,
        expenses: [],
      });

      if (success) {
        setTimeout(() => onSwitch(), 1500);
      }
    };

    if (!form.profilePic) {
      saveUser("");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      saveUser(reader.result);
    };
    reader.readAsDataURL(form.profilePic);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      submit();
    }
  };

  return (
    <div className={`auth-container ${theme}`}>
      <div className="auth-left">
        <h1>Trackify</h1>
        <p>Join thousands tracking their expenses smarter every day.</p>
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
          <h2>Create account</h2>

          <input
            name="firstName"
            placeholder="First Name"
            value={form.firstName}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className={errors.firstName ? "input-error" : ""}
          />
          <div className="error">{errors.firstName && `*${errors.firstName}`}</div>

          <input
            name="lastName"
            placeholder="Last Name"
            value={form.lastName}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className={errors.lastName ? "input-error" : ""}
          />
          <div className="error">{errors.lastName && `*${errors.lastName}`}</div>

          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            className={errors.email ? "input-error" : ""}
          />
          <div className="error">{errors.email && `*${errors.email}`}</div>

          <div>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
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

          <div>
            <div className="password-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className={errors.confirmPassword ? "input-error" : ""}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            <div className="error">
              {errors.confirmPassword && `*${errors.confirmPassword}`}
            </div>
          </div>

          <input
            type="file"
            accept="image/*"
            name="profilePic"
            onChange={handleChange}
          />
          <div className="upload-note">Profile picture is optional</div>

          {preview && <img src={preview} className="preview" alt="Profile preview" />}

          <button className="btn" onClick={submit}>
            Create account
          </button>

          <div className="switch">
            Already have an account? <span onClick={onSwitch}>Login</span>
          </div>
        </div>
      </div>
    </div>
  );
}