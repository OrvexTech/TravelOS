import "./LoginPage.css";

export default function LoginPage() {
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

          <input
            type="email"
            placeholder="Email Address"
          />

          <input
            type="password"
            placeholder="Password"
          />

          <button>
            Sign In
          </button>

        </div>

      </div>

    </div>
  );
}