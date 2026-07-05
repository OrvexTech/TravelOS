import { useState } from "react";
import { FaEye, FaEyeSlash, FaEnvelope, FaLock } from "react-icons/fa";
import { supabase } from "../../lib/supabase";
import "./LoginPage.css";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter Email and Password.");
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      return;
    }

    console.log("Login Success:", data);
    alert("Login Successful!");
  };

  return (
    <div className="login-container">
      {/* Left Side */}
      <div className="login-left">
        <div className="overlay">
          <h1>TravelOS</h1>

          <h2>Travel Agency Management System</h2>

          <p>
            Manage Visa, Passport, Customers, Staff, Licenses,
            Notifications and Reports from one secure platform.
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="login-right">
        <div className="login-card">

          <h2>Welcome Back</h2>

          <p>Please sign in to continue.</p>

          {/* Email */}
          <div className="input-box">

            <FaEnvelope className="input-icon" />

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

          </div>

          {/* Password */}
          <div className="password-box">

            <FaLock className="input-icon" />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <span
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>

          </div>

          {/* Options */}
          <div className="login-options">

            <label>

              <input type="checkbox" />

              <span>Remember Me</span>

            </label>

            <a href="#">Forgot Password?</a>

          </div>

          {/* Button */}
          <button onClick={handleLogin}>
            Sign In
          </button>

        </div>
      </div>
    </div>
  );
}