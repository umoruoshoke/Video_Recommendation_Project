import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './LoginPage.css';

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulated login delay
    setTimeout(() => {
      console.log('Login attempt with:', { email, password, rememberMe });

      // ✅ Call parent login handler to set isAuthenticated = true
      if (typeof onLogin === 'function') {
        onLogin();
      }

      setIsLoading(false);

      // ✅ Navigate to /Home after login success
      navigate('/Home');
    }, 1500);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">🎬</div>
          <h1>Welcome Back</h1>
          <p>Sign in to your Cinematic Discoveries account</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
              />
              <span>Remember me</span>
            </label>
            <Link to="/forgot-password" className="forgot-password">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="login-button" disabled={isLoading}>
            {isLoading ? <span className="spinner"></span> : 'Sign In'}
          </button>

          <div className="signup-link">
            Don't have an account? <Link to="/register">Sign up</Link>
          </div>
        </form>

        <div className="social-login">
          <p>Or sign in with</p>
          <div className="social-buttons">
            <button type="button" className="social-button google">
              <span className="icon">G</span> Google
            </button>
            <button type="button" className="social-button facebook">
              <span className="icon">f</span> Facebook
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
