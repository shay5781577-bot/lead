import React, { useState, useEffect } from 'react';
import './App.css';
import LeadForm from './components/LeadForm';
import Dashboard from './components/Dashboard';
import LeadTracking from './components/LeadTracking';
import EmployeeRegistration from './components/EmployeeRegistration';
import HomeScreen from './components/HomeScreen';
import BottomNav from './components/BottomNav';
import BackButton from './components/BackButton';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [refreshKey, setRefreshKey] = useState(0);
  const [employeeNumber, setEmployeeNumber] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // בדיקה אם יש מספר עובד ב-localStorage
    const savedEmployeeNumber = localStorage.getItem('employeeNumber');
    if (savedEmployeeNumber) {
      setEmployeeNumber(savedEmployeeNumber);
    }
    setIsLoading(false);
  }, []);

  const handleRegistrationComplete = (empNumber) => {
    setEmployeeNumber(empNumber);
  };

  const handleLeadSubmitted = () => {
    setRefreshKey(prev => prev + 1);
    // אפשר להחליף לדשבורד אחרי שליחת ליד
    // setActiveTab('dashboard');
  };

  // אם עדיין טוען, לא להציג כלום
  if (isLoading) {
    return null;
  }

  // אם אין מספר עובד, הצג מסך רישום
  if (!employeeNumber) {
    return (
      <div className="App">
        <EmployeeRegistration onRegistrationComplete={handleRegistrationComplete} />
      </div>
    );
  }

  // אם יש מספר עובד, הצג את המסך הבית או העמוד הנבחר
  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('employeeNumber');
    setEmployeeNumber(null);
    setCurrentPage('home');
  };

  return (
    <div className="App">
      {currentPage === 'home' ? (
        <HomeScreen 
          employeeNumber={employeeNumber} 
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      ) : (
        <>
          <div className="page-container">
            <BackButton onNavigate={handleNavigate} />
            <main className="main-content with-bottom-nav">
              {currentPage === 'form' ? (
                <LeadForm 
                  onLeadSubmitted={handleLeadSubmitted} 
                  employeeNumber={employeeNumber}
                />
              ) : currentPage === 'tracking' ? (
                <LeadTracking key={refreshKey} employeeNumber={employeeNumber} />
              ) : (
                <Dashboard key={refreshKey} employeeNumber={employeeNumber} />
              )}
            </main>
          </div>
          
          <BottomNav 
            currentPage={currentPage} 
            onNavigate={handleNavigate}
          />
        </>
      )}
    </div>
  );
}

export default App;

