import React, { useState } from 'react';
import { useModal } from '../../context/ModalContext';

export default function CreateProjectModal() {
  const { modals, closeModal } = useModal();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!modals.createProject) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation
    if (!name.trim()) {
      setError('Project name is required');
      return;
    }
    
    setError('');
    
    // Dispatch custom event for project creation
    const event = new CustomEvent('createProject', {
      detail: {
        name: name.trim(),
        description: description.trim()
      }
    });
    window.dispatchEvent(event);
    
    // Reset form
    setName('');
    setDescription('');
    closeModal('createProject');
  };

  return (
    <div 
      className="modal-overlay" 
      style={{ 
        display: modals.createProject ? 'flex' : 'none',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        zIndex: 1000,
        alignItems: 'center',
        justifyContent: 'center'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeModal('createProject');
        }
      }}
    >
      <div 
        className="modal-content" 
        style={{
          backgroundColor: '#1a1a1a',
          borderRadius: '12px',
          padding: '32px',
          width: '500px',
          maxWidth: '90%',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          className="close-modal" 
          onClick={() => closeModal('createProject')}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            zIndex: 10
          }}
        >
          &times;
        </button>
        
        <div className="modal-header" style={{ marginBottom: '24px' }}>
          <h2 className="modal-title" style={{ fontSize: '24px', fontWeight: '600', marginBottom: '8px' }}>
            Create New Project
          </h2>
          <p className="modal-subtitle" style={{ color: '#888', fontSize: '14px' }}>
            Start a new AI video generation project
          </p>
        </div>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label 
              htmlFor="projectName" 
              style={{
                fontSize: '14px',
                fontWeight: '500',
                color: 'white'
              }}
            >
              Project Name *
            </label>
            <input
              type="text"
              id="projectName"
              className="input-control"
              placeholder="e.g., Summer Campaign"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              required
              style={{
                backgroundColor: '#2d2d2d',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '12px 16px',
                color: 'white',
                fontSize: '14px',
                width: '100%'
              }}
            />
            {error && (
              <div className="form-error" style={{ color: '#fca5a5', fontSize: '12px', marginTop: '4px' }}>
                {error}
              </div>
            )}
          </div>
          
          <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label 
              htmlFor="projectDescription" 
              style={{
                fontSize: '14px',
                fontWeight: '500',
                color: 'white'
              }}
            >
              Description (optional)
            </label>
            <textarea
              id="projectDescription"
              className="input-control input-description"
              placeholder="Describe your project..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                backgroundColor: '#2d2d2d',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '12px 16px',
                color: 'white',
                fontSize: '14px',
                width: '100%',
                minHeight: '100px',
                resize: 'vertical'
              }}
            ></textarea>
          </div>
          
          <div className="modal-actions" style={{ display: 'flex', gap: '16px', marginTop: '24px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => closeModal('createProject')}
              style={{
                backgroundColor: '#2d2d2d',
                border: '1px solid #333',
                borderRadius: '8px',
                padding: '12px 24px',
                color: 'white',
                fontSize: '14px',
                cursor: 'pointer',
                flex: 1
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{
                backgroundColor: '#6b46c1',
                border: 'none',
                borderRadius: '8px',
                padding: '12px 24px',
                color: 'white',
                fontSize: '14px',
                cursor: 'pointer',
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <i className="fa-solid fa-magic" style={{ fontSize: '14px' }}></i> Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}