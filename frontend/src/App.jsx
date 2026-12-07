import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';

const AuthPreview = () => {
  const { isAuthenticated, user, logout } = useAuth();

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-badge">{user.role}</span>
          <h1 className="login-title">Signed in</h1>
          <p className="login-subtitle">
            {user.name} ({user.email})
          </p>
        </div>
        <button type="button" className="login-submit-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AuthPreview />
    </AuthProvider>
  );
};

export default App;
