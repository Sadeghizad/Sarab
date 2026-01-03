import React, { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';

export default function DashboardPage() {
  const { openModal } = useModal();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const savedProjects = localStorage.getItem('roya_projects_v1');
    if (savedProjects) {
      setProjects(JSON.parse(savedProjects));
    }
  }, []);

  const handleCreateProject = () => {
    openModal('createProject');
  };

  const handleProjectSelect = (projectId) => {
    localStorage.setItem('roya_active_project', projectId);
    window.location.hash = `project-${projectId}`;
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Your Projects</h1>
        <p className="dashboard-subtitle">Select a project to continue working or create a new one</p>
      </div>

      {projects.length === 0 ? (
        <div className="empty-dashboard">
          <i className="fa-solid fa-video empty-dashboard-icon"></i>
          <h3>No Projects Found</h3>
          <p>Get started by creating your first AI video project.</p>
          <button className="create-project-btn" onClick={handleCreateProject}>
            <i className="fa-solid fa-plus"></i> Create New Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <div 
              className="project-card" 
              key={project.id} 
              onClick={() => handleProjectSelect(project.id)}
            >
              <div className="project-icon">
                <i className="fa-solid fa-video"></i>
              </div>
              <h3 className="project-name">{project.name}</h3>
              <p className="project-description">{project.description || 'No description provided'}</p>
              <div className="project-meta">
                <span><i className="fa-solid fa-clock"></i> Last modified: {new Date(project.lastModified).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}