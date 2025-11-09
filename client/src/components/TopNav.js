import React from 'react';
import './TopNav.css';

const TopNav = ({ onNavigate }) => {
  return (
    <nav className="top-nav">
      <button 
        className="home-btn"
        onClick={() => onNavigate('home')}
      >
        <span className="home-arrow">←</span>
        <span className="home-text">חזרה</span>
      </button>
    </nav>
  );
};

export default TopNav;

