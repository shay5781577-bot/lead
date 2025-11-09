import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './LeadTracking.css';

const LeadTracking = ({ employeeNumber }) => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeads();
    // רענון אוטומטי כל 30 שניות
    const interval = setInterval(() => {
      fetchLeads();
    }, 30000);
    return () => clearInterval(interval);
  }, [employeeNumber]);

  const fetchLeads = async () => {
    try {
      const params = {};
      if (employeeNumber) {
        params.created_by = employeeNumber;
      }
      const response = await axios.get('/api/leads', { params });
      setLeads(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching leads:', error);
      setLoading(false);
    }
  };

  // שלבי התהליך
  const stages = [
    { key: 'new', label: 'ליד נשלח למוקד', icon: '📤' },
    { key: 'quote_saved', label: 'הצעה נשמרה', icon: '💾' },
    { key: 'sold', label: 'ליד נמכר', icon: '✅' }
  ];

  // מיפוי סטטוסים קיימים לשלבים החדשים
  const statusMapping = {
    'new': 'new',
    'quote': 'quote_saved',
    'quote_opened': 'quote_saved',
    'quote_saved': 'quote_saved',
    'saved': 'quote_saved',
    'sold': 'sold',
    'purchased': 'sold'
  };

  const getCurrentStageIndex = (status) => {
    const mappedStatus = statusMapping[status] || 'new';
    return stages.findIndex(stage => stage.key === mappedStatus);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('he-IL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="lead-tracking-container">
        <div className="loading">טוען לידים...</div>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="lead-tracking-container">
        <div className="no-leads">
          <div className="no-leads-icon">📭</div>
          <h2>אין לידים עדיין</h2>
          <p>הלידים שתועבר יופיעו כאן</p>
        </div>
      </div>
    );
  }

  return (
    <div className="lead-tracking-container">
      <h2 className="tracking-title">מעקב אחרי הלידים שלי</h2>
      
      <div className="leads-list">
        {leads.map((lead) => {
          const currentStageIndex = getCurrentStageIndex(lead.status);
          
          return (
            <div key={lead.id} className="lead-card">
              <div className="lead-header">
                <div className="lead-name">
                  <h3>{lead.first_name} {lead.last_name}</h3>
                  <span className="lead-product">{lead.product_name}</span>
                </div>
                <div className="lead-date">
                  <span>תאריך: {formatDate(lead.created_at)}</span>
                </div>
              </div>

              <div className="progress-tracker">
                <div 
                  className="modern-timeline"
                  style={{
                    '--progress-width': `${(currentStageIndex / (stages.length - 1)) * 100}%`
                  }}
                >
                  {stages.map((stage, index) => {
                    const isCompleted = index < currentStageIndex;
                    const isCurrent = index === currentStageIndex;
                    const isUpcoming = index > currentStageIndex;
                    
                    return (
                      <div 
                        key={stage.key} 
                        className={`timeline-node ${isCompleted ? 'completed' : ''} ${isCurrent ? 'active' : ''} ${isUpcoming ? 'upcoming' : ''}`}
                      >
                        <div className="node-container">
                          {isCurrent && (
                            <div className="active-marker"></div>
                          )}
                          <div className="node-circle">
                            <div className="node-inner">
                              {isCompleted ? (
                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>✓</span>
                              ) : (
                                <span className="node-emoji">{stage.icon}</span>
                              )}
                            </div>
                          </div>
                          <div className="node-label">{stage.label}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LeadTracking;

