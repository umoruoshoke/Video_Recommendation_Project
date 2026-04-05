import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from './LoginPage';
import RegistrationPage from './RegistrationPage';
import Home from './Home';
import './App.css';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  return (
    <Router>
      <div className="app-container">
        {/* Navigation Bar */}
        <nav className="main-navigation">
          <div className="nav-brand">
            <Link to="/" className="brand-link">
              <span className="logo-icon">🎬</span>
              <span className="brand-name">Cinematic Discoveries</span>
            </Link>
          </div>

          <div className="nav-links">
            {isAuthenticated ? (
              <>
                <Link to="/Home" className="nav-link">Home</Link>
                <Link to="/premium" className="nav-link">Premium</Link>
                <button onClick={handleLogout} className="nav-button">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="nav-link">Register</Link>
              </>
            )}
          </div>
        </nav>

        {/* Routes */}
        <div className="content-wrapper">
          <Routes>
            <Route 
              path="/" 
              element={isAuthenticated ? <Navigate to="/Home" replace /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/login" 
              element={isAuthenticated ? <Navigate to="/Home" replace /> : <LoginPage onLogin={handleLogin} />} 
            />
            <Route 
              path="/register" 
              element={isAuthenticated ? <Navigate to="/Home" replace /> : <RegistrationPage onRegister={handleLogin} />} 
            />
            <Route 
              path="/Home" 
              element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="/premium" 
              element={isAuthenticated ? <div className="premium-page">Premium Content</div> : <Navigate to="/login" replace />} 
            />
            <Route 
              path="*" 
              element={
                <div className="not-found-page">
                  <h2>404 - Page Not Found</h2>
                  <Link to="/" className="home-link">Return to Home</Link>
                </div>
              } 
            />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="main-footer">
          <div className="footer-content">
            <p>© {new Date().getFullYear()} Cinematic Discoveries. All rights reserved.</p>
            <div className="footer-links">
              <Link to="/privacy" className="footer-link">Privacy Policy</Link>
              <Link to="/terms" className="footer-link">Terms of Service</Link>
              <Link to="/contact" className="footer-link">Contact Us</Link>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;
