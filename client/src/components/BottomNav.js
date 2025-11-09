import React from 'react';
import './BottomNav.css';

const BottomNav = ({ currentPage, onNavigate }) => {
  const navItems = [
    { key: 'form', icon: '📤', label: 'העברת ליד', page: 'form' },
    { key: 'tracking', icon: '📊', label: 'מעקב לידים', page: 'tracking' },
    { key: 'dashboard', icon: '📈', label: 'הנתונים שלי', page: 'dashboard' },
  ];

  return (
    <nav className="bottom-nav">
      <div className="bottom-nav-container">
        {navItems.map((item) => (
          <button
            key={item.key}
            className={`nav-btn ${currentPage === item.page ? 'active' : ''}`}
            onClick={() => onNavigate(item.page)}
          >
            <div className="nav-btn-icon">{item.icon}</div>
            <span className="nav-btn-label">{item.label}</span>
            <div className="nav-btn-indicator"></div>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;

