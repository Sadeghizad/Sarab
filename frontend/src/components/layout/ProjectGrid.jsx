import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useModal } from '../../context/ModalContext';

export default function ProjectGrid() {
  const { currentUser } = useAuth();
  const { openModal } = useModal();
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [chatHistory, setChatHistory] = useState({});
  const [projectFiles, setProjectFiles] = useState({});

  // Load initial data from localStorage
  useEffect(() => {
    const savedProjects = localStorage.getItem('roya_projects_v1');
    if (savedProjects) setProjects(JSON.parse(savedProjects));
    
    const savedChatHistory = localStorage.getItem('roya_chat_history_v1');
    if (savedChatHistory) setChatHistory(JSON.parse(savedChatHistory));
    
    const savedProjectFiles = localStorage.getItem('roya_project_files_v1');
    if (savedProjectFiles) setProjectFiles(JSON.parse(savedProjectFiles));
    
    const savedActiveProject = localStorage.getItem('roya_active_project');
    if (savedActiveProject) setActiveProjectId(savedActiveProject);
  }, []);

  // Handle project selection
  const handleProjectSelect = (projectId) => {
    setActiveProjectId(projectId);
    localStorage.setItem('roya_active_project', projectId);
  };

  // Create new project
  const createNewProject = (name, description) => {
    const now = new Date();
    const projectId = 'project_' + Date.now();
    const newProject = {
      id: projectId,
      name: name,
      description: description,
      created: now.toISOString(),
      lastModified: now.toISOString()
    };
    
    const updatedProjects = [...projects, newProject];
    setProjects(updatedProjects);
    localStorage.setItem('roya_projects_v1', JSON.stringify(updatedProjects));
    
    // Initialize chat history for new project
    const newChatHistory = {
      ...chatHistory,
      [projectId]: [
        {
          sender: 'bot',
          text: `Welcome to "${name}"! I'm Roya AI. Describe what kind of video you'd like to create, and I'll help you generate it.`,
          timestamp: now.toISOString()
        }
      ]
    };
    setChatHistory(newChatHistory);
    localStorage.setItem('roya_chat_history_v1', JSON.stringify(newChatHistory));
    
    // Initialize files for new project
    const newProjectFiles = {
      ...projectFiles,
      [projectId]: []
    };
    setProjectFiles(newProjectFiles);
    localStorage.setItem('roya_project_files_v1', JSON.stringify(newProjectFiles));
    
    // Set as active project
    handleProjectSelect(projectId);
  };

  // Add message to chat
  const addMessageToChat = (projectId, message, sender) => {
    if (!chatHistory[projectId]) return;
    
    const now = new Date();
    const newMessage = {
      text: message,
      sender: sender,
      timestamp: now.toISOString()
    };
    
    const updatedChatHistory = {
      ...chatHistory,
      [projectId]: [...chatHistory[projectId], newMessage]
    };
    setChatHistory(updatedChatHistory);
    localStorage.setItem('roya_chat_history_v1', JSON.stringify(updatedChatHistory));
  };

  // Get active project
  const activeProject = projects.find(project => project.id === activeProjectId);

  return (
    <div className="workspace-layout">
      {/* Chat Panel (left) */}
      <div className="chat-panel">
        <div className="chat-header">
          <div className="active-project-info">
            <div className="chat-header-title">
              <div className="project-name">
                <i className="fa-solid fa-video" style={{ color: 'var(--accent-yellow)' }}></i>
                <span>{activeProject?.name || 'Select a project to begin'}</span>
              </div>
              <div className="project-description">
                {activeProject?.description || 'No description'}
              </div>
            </div>
          </div>
          <div className="chat-header-actions">
            <button className="chat-header-btn" title="Clear Chat">
              <i className="fa-solid fa-trash"></i>
            </button>
            <button className="chat-header-btn" title="Settings">
              <i className="fa-solid fa-gear"></i>
            </button>
          </div>
        </div>
        
        <div className="chat-window">
          {(chatHistory[activeProjectId] || []).map((msg, index) => (
            <div key={index} className={`message ${msg.sender}-message`}>
              <div className="message-content">{msg.text}</div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
        
        <div className="chat-container">
          <div className="input-bar">
            <button className="attach-btn">
              <i className="fa-solid fa-paperclip"></i>
            </button>
            <textarea
              className="chat-input"
              placeholder="Describe what you want to create..."
              rows="1"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  const message = e.target.value.trim();
                  if (message && activeProjectId) {
                    addMessageToChat(activeProjectId, message, 'user');
                    e.target.value = '';
                  }
                }
              }}
            ></textarea>
            <button className="mic-btn">
              <i className="fa-solid fa-microphone"></i>
            </button>
            <button className="send-btn">
              <i className="fa-solid fa-arrow-up"></i>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Viewport (center) */}
      <div className="viewport">
        <div className="viewport-placeholder">3D Viewport</div>
      </div>

      {/* Project Sidebar (right) */}
      <div className="project-sidebar">
        <div className="tree-header">
          <span>Projects</span>
          <div className="tree-actions">
            <button className="tree-btn" title="Collapse All">
              <i className="fa-solid fa-compress-alt"></i>
            </button>
            <button className="tree-btn" title="Refresh">
              <i className="fa-solid fa-rotate"></i>
            </button>
          </div>
        </div>
        
        <div className="tree-content">
          <ul className="tree-ul">
            {projects.map(project => (
              <li className="tree-node" key={project.id}>
                <div
                  className={`tree-item ${activeProjectId === project.id ? 'active' : ''}`}
                  onClick={() => handleProjectSelect(project.id)}
                >
                  <i className="folder-icon fa-solid fa-video"></i>
                  <span className="tree-name">{project.name}</span>
                  <span className="tree-meta">
                    {new Date(project.created).toLocaleDateString()}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          
          {projects.length === 0 && (
            <div className="tree-empty">
              <i className="fa-regular fa-folder-open no-projects-icon"></i>
              <div className="no-projects-title">No Projects Yet</div>
              <div className="no-projects-text">Create your first project to start generating AI videos.</div>
              <button 
                className="create-first-project-btn" 
                onClick={() => openModal('createProject')}
              >
                <i className="fa-solid fa-plus"></i> Create First Project
              </button>
            </div>
          )}
        </div>
        
        <div className="tree-footer">
          <button 
            className="tree-footer-btn" 
            onClick={() => openModal('createProject')}
          >
            <i className="fa-solid fa-plus"></i> New Project
          </button>
        </div>
      </div>
    </div>
  );
}