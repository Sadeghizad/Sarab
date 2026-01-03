import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useModal } from '../context/ModalContext';

// Logic Hooks
import { useProjects } from '../hooks/useProjects';
import { useChatFlow } from '../hooks/useChatFlow';

// Components
import MediaUploadArea from '../components/chat/MediaUploadArea';
import CardResponse from '../components/chat/CardResponse';
import ImageSelectionStep from '../components/chat/ImageSelectionStep';
import VideoPlayer from '../components/chat/VideoPlayer';

export default function MainPage() {
  const { currentUser, logout } = useAuth();
  const { modals, openModal, closeModal } = useModal();
  
  // 1. Initialize Project Logic
  const { 
    projects, 
    activeProjectId, 
    activeProject, 
    projectFiles,
    selectProject, 
    createProject,
    addFileToProject,
    updateFileStatus
  } = useProjects();

  // 2. Initialize Chat Logic
  const {
    history,
    step, 
    isLoading,
    isInputLocked,
    currentCards,
    generatedVideoUrl,
    isVideoReady,
    addMessage,
    initChatForNewProject,
    handleSendMessage,
    handleConfirmCards,
    handleRegenerateCards,
    startVideoGeneration
  } = useChatFlow(activeProjectId, projectFiles);

  // 3. UI State
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  const chatWindowRef = useRef(null);

  // --- Effects ---
  useEffect(() => {
    const savedMode = localStorage.getItem('roya_advanced_mode');
    if (savedMode) setIsAdvancedMode(JSON.parse(savedMode));
  }, []);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [history, step, activeProjectId, isLoading]);

  useEffect(() => {
    const handleCreateEvent = (e) => {
      createProject(e.detail.name, e.detail.description, initChatForNewProject);
    };
    window.addEventListener('createProject', handleCreateEvent);
    return () => window.removeEventListener('createProject', handleCreateEvent);
  }, [projects]);


  // --- UI Handlers ---
  const handleModeToggle = (e) => {
    setIsAdvancedMode(e.target.checked);
    localStorage.setItem('roya_advanced_mode', JSON.stringify(e.target.checked));
  };

  const handleFileUpload = (files) => {
    if (!activeProjectId || files.length === 0) return;
    
    Array.from(files).forEach(file => {
      const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      const fileData = {
          id: fileId,
          name: file.name,
          size: (file.size / 1024).toFixed(2) + ' KB',
          type: file.type,
          status: 'uploading',
          progress: 0
      };
      addFileToProject(activeProjectId, fileData);
      
      addMessage(activeProjectId, `Uploading file: ${file.name}`, 'user');

      let progress = 0;
      const interval = setInterval(() => {
        progress += 20;
        if (progress >= 100) {
          clearInterval(interval);
          updateFileStatus(activeProjectId, fileId, { status: 'uploaded', progress: 100 });
          addMessage(activeProjectId, `File uploaded successfully: ${file.name}`, 'system');
        } else {
          updateFileStatus(activeProjectId, fileId, { progress: progress });
        }
      }, 300);
    });
  };

  // --- Render Helpers ---
  const getMainGridStyle = () => {
    if (!activeProjectId) return { gridTemplateColumns: '1fr' };
    if (isAdvancedMode) return { gridTemplateColumns: '350px 1fr 250px' };
    return { gridTemplateColumns: '1fr 250px' };
  };

  return (
    <div className="app-container">
      {/* HEADER */}
      <header>
        <div className="header-left">
          <button className="home-btn active" onClick={() => selectProject(null)}>
            <i className="fa-solid fa-house"></i>
          </button>
          
          <div className="mode-toggle-wrapper">
            <span>Normal</span>
            <label className="switch">
              <input 
                type="checkbox" 
                checked={isAdvancedMode}
                onChange={handleModeToggle}
              />
              <span className="slider"></span>
            </label>
            <span>Adv</span>
          </div>

          {isAdvancedMode && (
            <div className="nav-tabs">
              <button className="tab-btn active">Generate</button>
              <button className="tab-btn">Image</button>
              <button className="tab-btn">Sound</button>
              <button className="tab-btn">Video</button>
            </div>
          )}
        </div>
        <div className="header-right">
          <button className="plans-btn" onClick={() => openModal('plans')}>
             <i className="fa-solid fa-rocket"></i> Plans
          </button>
          <div className="user-profile">
            <span>{currentUser?.name || 'User'}</span>
            <button className="logout-btn" onClick={logout}>
               <i className="fa-solid fa-arrow-right-from-bracket"></i>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="main-container" style={{ ...getMainGridStyle(), height: 'calc(100vh - 60px)', display: 'grid' }}>
        
        {!activeProjectId ? (
          <div className="dashboard-view active" style={{ gridColumn: '1 / -1' }}>
            <div className="dashboard-header">
              <h1>Your Projects</h1>
              <button className="create-project-btn" onClick={() => openModal('createProject')}>
                <i className="fa-solid fa-plus"></i> New Project
              </button>
            </div>
              <div className="projects-grid">
                {projects?.map(p => ( 
                    <div className="project-card" key={p.id} onClick={() => selectProject(p.id)}>
                        <h3>{p.name}</h3>
                        <p>{p.description}</p>
                    </div>
                ))}
              </div>
          </div>
        ) : (
          <>
            {/* COLUMN 1: CHAT */}
            <aside className="chat-panel" style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div className="chat-header">
                <div className="project-name">
                  <i className="fa-solid fa-video" style={{ color: 'var(--accent-yellow)' }}></i>
                  <span>{activeProject?.name}</span>
                </div>
              </div>
              
              <div className="chat-window" ref={chatWindowRef}>
                {history.map((msg, i) => (
                  <div key={msg.id || i} className={`message ${msg.sender}-message`}>
                    <div className="message-content">
                      {typeof msg.text === 'string' 
                        ? msg.text 
                        : JSON.stringify(msg.text)
                      }
                    </div>
                  </div>
                ))}
                
                {/* --- FIX IS HERE --- */}
                {step === 'cards' && currentCards.length > 0 && (
                  <div className="message bot-message">
                    <CardResponse 
                      /* 
                         CRITICAL FIX: 
                         CardResponse expects strings, but currentCards are objects {id, title, description}.
                         We map them to strings using the description. 
                      */
                      cards={currentCards.map(c => c.description || c.title || "No content available")} 
                      onRegenerate={handleRegenerateCards}
                      onConfirm={handleConfirmCards}
                    />
                  </div>
                )}
                
                {step === 'images' && (
                  <div className="message bot-message">
                    <div style={{ pointerEvents: 'none', opacity: 0.8 }}>
                        <ImageSelectionStep 
                          onConfirmSelection={() => {}} 
                          readOnly={true} 
                        />
                    </div>
                    <div style={{textAlign: 'center', marginTop: '10px'}}>
                        <button className="btn btn-sm btn-primary" onClick={startVideoGeneration}>
                            Continue to Video <i className="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                  </div>
                )}
                
                {step === 'video' && generatedVideoUrl && (
                  <div className="message bot-message">
                      <VideoPlayer videoUrl={generatedVideoUrl} autoPlay={isVideoReady} />
                  </div>
                )}

                {isLoading && (
                   <div className="message bot-message"><div className="loading-spinner"></div></div>
                )}
              </div>
              
              {!isInputLocked && (
                <div className="chat-container">
                  <MediaUploadArea onFileUpload={handleFileUpload} isUploading={isLoading} />
                  <div className="input-bar">
                    <textarea
                      className="chat-input"
                      placeholder="Describe what you want to create..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e.target.value);
                          e.target.value = '';
                        }
                      }}
                    ></textarea>
                    <button className="send-btn" onClick={(e) => {
                       const ta = document.querySelector('.chat-input');
                       handleSendMessage(ta.value);
                       ta.value = '';
                    }}>
                      <i className="fa-solid fa-arrow-up"></i>
                    </button>
                  </div>
                </div>
              )}
            </aside>

            {isAdvancedMode && (
              <div className="viewport">
                <div className="viewport-placeholder">3D Viewport Area</div>
              </div>
            )}

            <aside className="feature-tree">
               <div className="tree-header"><span>Projects</span></div>
               <ul className="tree-ul">
                  {projects.map(p => (
                    <li className="tree-node" key={p.id} onClick={() => selectProject(p.id)}>
                       <div className={`tree-item ${activeProjectId === p.id ? 'active' : ''}`}>
                          <i className="folder-icon fa-solid fa-video"></i>
                          <span>{p.name}</span>
                       </div>
                    </li>
                  ))}
               </ul>
                   <button 
                        onClick={() => openModal('createProject')} 
                        style={{background: 'none', border: 'none', color: '#fff', cursor: 'pointer'}}
                    >
                        <i className="fa-solid fa-plus"></i>
                    </button>
              </aside>
          </>
        )}
      </div>
      
        {modals.createProject && (
          <div className="modal-overlay">
            <div className="modal-content">
              <span className="close-modal" onClick={() => closeModal('createProject')}>&times;</span>
              <h2>Create Project</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                createProject(e.target.name.value, e.target.desc.value, initChatForNewProject);
                closeModal('createProject');
              }}>
                <input name="name" placeholder="Project Name" required className="input-control" />
                <textarea name="desc" placeholder="Description" className="input-control"></textarea>
                <button className="btn btn-primary">Create</button>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}
