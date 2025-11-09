import React, { useState } from 'react';
import './EmployeeRegistration.css';

const EmployeeRegistration = ({ onRegistrationComplete }) => {
  const [employeeNumber, setEmployeeNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!employeeNumber.trim()) {
      setError('מספר עובד חובה');
      return;
    }

    // שמירת מספר העובד ב-localStorage
    localStorage.setItem('employeeNumber', employeeNumber.trim());
    
    // קריאה לפונקציה שמעדכנת את האפליקציה
    if (onRegistrationComplete) {
      onRegistrationComplete(employeeNumber.trim());
    }
  };

  return (
    <div className="registration-container">
      <div className="registration-card">
        <div className="platform-header">
          <h2 className="platform-title">שתפ עובדי מטה</h2>
        </div>
        
        <div className="welcome-header">
          <div className="animated-icon">
            <div className="icon-circle"></div>
            <span className="money-emoji">💰</span>
          </div>
          <h1>בואו נתחיל להרוויח</h1>
          <p className="tagline">כל ליד שנמכר = כסף בכיס שלך</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="employeeNumber">מספר עובד</label>
            <input
              type="text"
              id="employeeNumber"
              name="employeeNumber"
              value={employeeNumber}
              onChange={(e) => setEmployeeNumber(e.target.value)}
              placeholder="הכנס מספר עובד"
              required
              autoFocus
              className="employee-input"
            />
          </div>

          <button type="submit" className="submit-btn">
            התחל להרוויח
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployeeRegistration;

