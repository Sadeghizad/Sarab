import React, { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';

export default function ProjectPage() {
  const { openModal } = useModal();
  const [activeProjectId, setActiveProjectId] = useState(() => 
    localStorage.getItem('roya_active_project')
  );
  const [projects, setProjects] = useState([]);
  const [chatHistory, setChatHistory] = useState({});

  useEffect(() => {
    const savedProjects = localStorage.getItem('roya_projects_v1');
    if (savedProjects) setProjects(JSON.parse(savedProjects));
    
    const savedChatHistory = localStorage.getItem('roya_chat_history_v1');
    if (savedChatHistory) setChatHistory(JSON.parse(savedChatHistory));
  }, []);

  const activeProject = projects.find(p => p.id === activeProjectId);

  const addMessageToChat = (message, sender) => {
    if (!activeProjectId) return;
    
    const now = new Date();
    const newMessage = {
      text: message,
      sender: sender,
      timestamp: now.toISOString()
    };
    
    const updatedChatHistory = {
      ...chatHistory,
      [activeProjectId]: [...(chatHistory[activeProjectId] || []), newMessage]
    };
    
    setChatHistory(updatedChatHistory);
    localStorage.setItem('roya_chat_history_v1', JSON.stringify(updatedChatHistory));
  };

  if (!activeProjectId || !activeProject) {
    return (
      <div className="project-placeholder">
        <h2>Select a project to begin</h2>
        <p>Choose a project from the sidebar to start working.</p>
      </div>
    );
  }

  return (
    <div className="project-view">
      <aside className="chat-panel">
        <div className="chat-header">
          <div className="active-project-info">
            <div className="chat-header-title">
              <div className="project-name">
                <i className="fa-solid fa-video" style={{ color: 'var(--accent-yellow)' }}></i>
                <span>{activeProject.name}</span>
              </div>
              <div className="project-description">
                {activeProject.description || 'No description'}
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
                  if (message) {
                    addMessageToChat(message, 'user');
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
      </aside>

      <div className="viewport">
        <div className="viewport-placeholder">3D Viewport</div>
      </div>

      <aside className="feature-tree">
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
                  onClick={() => setActiveProjectId(project.id)}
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
        </div>
        
        <div className="tree-footer">
          <button className="tree-footer-btn" onClick={() => openModal('createProject')}>
            <i className="fa-solid fa-plus"></i> New Project
          </button>
        </div>
      </aside>
    </div>
  );
}