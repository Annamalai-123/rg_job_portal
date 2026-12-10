import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DesignerManagement from '../components/DesignerManagement';
import JobManagement from '../components/JobManagement';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [designerRefreshKey, setDesignerRefreshKey] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-navbar">
        <div className="dashboard-brand">
          <span className="dashboard-brand-title">Regin Job Portal</span>
          <span className="role-badge role-badge--admin">ADMIN</span>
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
          <h1 className="dashboard-heading">Admin Dashboard</h1>
          <p className="dashboard-description">
            Welcome, {user?.name}. Create and assign design jobs or manage your
            designer team below.
          </p>
        </section>

        <JobManagement designerRefreshKey={designerRefreshKey} />
        <DesignerManagement
          onDesignerCreated={() => setDesignerRefreshKey((prev) => prev + 1)}
        />
      </main>
    </div>
  );
};

export default AdminDashboard;
