import React from 'react';
import './HomeScreen.css';

const HomeScreen = ({ employeeNumber, onNavigate, onLogout }) => {
  return (
    <div className="home-screen">
      <div className="animated-background"></div>
      
      <button className="logout-btn" onClick={onLogout}>
        <span className="logout-icon">🚪</span>
        <span className="logout-text">התנתק</span>
      </button>
      
      <div className="home-header">
        <div className="title-wrapper">
          <h1 className="welcome-title">
            <span className="title-line">שלום</span>
            <span className="title-emoji">👋</span>
          </h1>
          <div className="title-underline"></div>
        </div>
        <p className="welcome-subtitle">בואו נתחיל להרוויח</p>
      </div>

      <div className="nav-menu">
        <button 
          className="nav-item nav-item-1" 
          onClick={() => onNavigate('form')}
        >
          <div className="nav-item-bg"></div>
          <div className="nav-item-content">
            <span className="nav-icon">📤</span>
            <span className="nav-text">העברת ליד חדש</span>
            <span className="nav-arrow">→</span>
          </div>
          <div className="nav-item-shine"></div>
        </button>

        <button 
          className="nav-item nav-item-2" 
          onClick={() => onNavigate('tracking')}
        >
          <div className="nav-item-bg"></div>
          <div className="nav-item-content">
            <span className="nav-icon">📊</span>
            <span className="nav-text">מעקב לידים</span>
            <span className="nav-arrow">→</span>
          </div>
          <div className="nav-item-shine"></div>
        </button>

        <button 
          className="nav-item nav-item-3" 
          onClick={() => onNavigate('dashboard')}
        >
          <div className="nav-item-bg"></div>
          <div className="nav-item-content">
            <span className="nav-icon">📈</span>
            <span className="nav-text">הנתונים שלי</span>
            <span className="nav-arrow">→</span>
          </div>
          <div className="nav-item-shine"></div>
        </button>
      </div>
    </div>
  );
};

export default HomeScreen;

