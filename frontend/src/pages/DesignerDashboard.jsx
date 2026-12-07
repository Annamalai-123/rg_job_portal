import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const DesignerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-navbar">
        <div className="dashboard-brand">
          <span className="dashboard-brand-title">Regin Job Portal</span>
          <span className="role-badge role-badge--designer">DESIGNER</span>
        </div>

        <div className="dashboard-user-controls">
          <div className="dashboard-user-info">
            <span className="dashboard-user-name">{user?.name}</span>
            <span className="dashboard-user-email">{user?.email}</span>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-card">
          <h1 className="dashboard-heading">Designer Dashboard</h1>
          <p className="dashboard-description">
            Welcome, {user?.name}. You are signed in to your designer
            workspace. Assigned jobs and task updates will appear here in the
            next phase.
          </p>

          <div className="dashboard-meta">
            <span>
              <strong>Role:</strong> {user?.role}
            </span>
            <span>
              <strong>Email:</strong> {user?.email}
            </span>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DesignerDashboard;

