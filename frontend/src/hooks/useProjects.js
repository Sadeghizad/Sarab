import { useState, useEffect } from 'react';

// NAMED EXPORT to match your MainPage import
export const useProjects = () => {
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [projectFiles, setProjectFiles] = useState({}); // { projectId: [files] }

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const savedProjects = JSON.parse(localStorage.getItem('roya_projects_v1') || '[]');
      const savedFiles = JSON.parse(localStorage.getItem('roya_project_files_v1') || '{}');
      const savedActiveId = localStorage.getItem('roya_active_project');

      setProjects(savedProjects);
      setProjectFiles(savedFiles);
      if (savedActiveId) setActiveProjectId(savedActiveId);
    } catch (e) {
      console.error("Error loading project data", e);
      // Fallback to safe defaults
      setProjects([]);
      setProjectFiles({});
    }
  }, []);

  // Persist changes
  useEffect(() => {
    localStorage.setItem('roya_projects_v1', JSON.stringify(projects));
    localStorage.setItem('roya_project_files_v1', JSON.stringify(projectFiles));
    if (activeProjectId) {
      localStorage.setItem('roya_active_project', activeProjectId);
    } else {
      localStorage.removeItem('roya_active_project');
    }
  }, [projects, activeProjectId, projectFiles]);

  const selectProject = (id) => setActiveProjectId(id);

  const createProject = (name, description, onSuccess) => {
    const newProject = {
      id: Date.now().toString(),
      name,
      description,
      createdAt: new Date().toISOString()
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
    setProjectFiles(prev => ({ ...prev, [newProject.id]: [] }));
    
    if (onSuccess) onSuccess(newProject.id);
  };

  const addFileToProject = (projectId, fileData) => {
    setProjectFiles(prev => {
      const currentFiles = prev[projectId] || [];
      return { ...prev, [projectId]: [...currentFiles, fileData] };
    });
  };

  const updateFileStatus = (projectId, fileId, updates) => {
    setProjectFiles(prev => {
      const files = prev[projectId] || [];
      const updatedFiles = files.map(f => 
        f.id === fileId ? { ...f, ...updates } : f
      );
      return { ...prev, [projectId]: updatedFiles };
    });
  };

  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  return {
    projects,
    activeProjectId,
    activeProject,
    projectFiles,
    selectProject,
    createProject,
    addFileToProject,
    updateFileStatus
  };
};
