import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ employeeNumber }) => {
  const [stats, setStats] = useState({
    quotesSent: 0,
    purchased: 0,
    totalLeads: 0
  });
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    
    // רענון אוטומטי כל 30 שניות
    const interval = setInterval(() => {
      fetchStats();
    }, 30000);

    return () => clearInterval(interval);
  }, [period, employeeNumber]);

  const fetchStats = async () => {
    try {
      const params = { period };
      if (employeeNumber) {
        params.created_by = employeeNumber;
      }
      const response = await axios.get('/api/stats', { params });
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('he-IL').format(num);
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>הנתונים שלי</h2>
        <div className="period-selector">
          <button
            className={period === 'all' ? 'active' : ''}
            onClick={() => setPeriod('all')}
          >
            כל הזמנים
          </button>
          <button
            className={period === 'month' ? 'active' : ''}
            onClick={() => setPeriod('month')}
          >
            החודש האחרון
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">טוען נתונים...</div>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-content">
              <span className="stat-label">סה"כ לידים</span>
              <p className="stat-value">{formatNumber(stats.totalLeads)}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-content">
              <span className="stat-label">הצעות שנשמרו</span>
              <p className="stat-value">{formatNumber(stats.quotesSent)}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-content">
              <span className="stat-label">פוליסות שנרכשו</span>
              <p className="stat-value">{formatNumber(stats.purchased)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

