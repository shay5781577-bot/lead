import React from 'react';
import './BackButton.css';

const BackButton = ({ onNavigate }) => {
  return (
    <div className="top-header">
      <button 
        className="back-button"
        onClick={() => onNavigate('home')}
        aria-label="חזרה למסך הבית"
      >
        <span className="back-arrow">←</span>
        <span className="back-text">חזרה</span>
      </button>
    </div>
  );
};

export default BackButton;

