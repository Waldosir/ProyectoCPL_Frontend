import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="home-container">
      <header className="home-header">
        <div className="header-content">
          <h1>Medic Store</h1>
          <div className="user-info">
            <span>Welcome, {user?.email || user?.name || 'User'}</span>
            <button onClick={handleLogout} className="exit-button">
              Exit
            </button>
          </div>
        </div>
      </header>

      <main className="home-main">
        <div className="welcome-section">
          <h2>Date Management System</h2>
          <p>Select an option to manage medical appointments</p>
        </div>

        <div className="navigation-grid">
          <Link to="/create-date" className="nav-card">
            <div className="nav-icon">📅</div>
            <h3>Create Date</h3>
            <p>Schedule a new medical appointment</p>
          </Link>

          <Link to="/read-date" className="nav-card">
            <div className="nav-icon">📋</div>
            <h3>Read Date</h3>
            <p>View all scheduled appointments</p>
          </Link>

          <Link to="/modify-date" className="nav-card">
            <div className="nav-icon">✏️</div>
            <h3>Modify Date</h3>
            <p>Update existing appointments</p>
          </Link>

          <Link to="/delete-date" className="nav-card">
            <div className="nav-icon">🗑️</div>
            <h3>Delete Date</h3>
            <p>Remove appointments from schedule</p>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Home;
