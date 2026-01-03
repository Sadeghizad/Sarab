import React, { useState, useEffect } from 'react';
import DashboardPage from '../../pages/DashboardPage';
import ProjectPage from '../../pages/ProjectPage';

export default function AppRouter() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (hash.startsWith('project-')) {
        setCurrentPage('project');
      } else {
        setCurrentPage('dashboard');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="router-container">
      {currentPage === 'dashboard' ? <DashboardPage /> : <ProjectPage />}
    </div>
  );
}