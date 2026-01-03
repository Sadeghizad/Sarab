import React from 'react';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';

export default function SettingsModal() {
  const { modals, closeModal } = useModal();
  const { logout } = useAuth();
  
  if (!modals.settings) return null;

  const handleClose = (e) => {
    if (e.target === e.currentTarget) {
      closeModal('settings');
    }
  };

  return (
    <div 
      className="modal-overlay" 
      onClick={handleClose}
      style={{ display: 'flex' }}
    >
      <div className="modal-content" style={{ width: '850px', height: '700px' }}>
        <button className="close-modal" onClick={() => closeModal('settings')}>&times;</button>
        
        <header>
          <div className="header-left">
            <button className="home-btn" onClick={() => closeModal('settings')}>
              <i className="fa-solid fa-arrow-left"></i>
            </button>
            <div className="logo-text">Roya Studio</div>
          </div>
        </header>
        
        <div className="settings-container">
          <h1 className="section-title">Settings</h1>
          
          {/* General */}
          <div className="settings-group">
            <div className="setting-row">
              <div>
                <div className="setting-label">Dark Mode</div>
                <div className="setting-description">Switch between light and dark appearance</div>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">Theme</div>
                <div className="setting-description">Choose your UI theme</div>
              </div>
              <div className="segmented-control">
                <button className="seg-btn">System</button>
                <button className="seg-btn active">Dark</button>
                <button className="seg-btn">Light</button>
              </div>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">Visual Density</div>
                <div className="setting-description">Adjust spacing and element size</div>
              </div>
              <div className="segmented-control">
                <button className="seg-btn active">Comfortable</button>
                <button className="seg-btn">Compact</button>
              </div>
            </div>
          </div>
          
          {/* AI & Generation */}
          <div className="settings-group">
            <div className="setting-row">
              <div>
                <div className="setting-label">Auto-Save Models</div>
                <div className="setting-description">Automatically save generated models</div>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">High-Quality Preview</div>
                <div className="setting-description">Use higher resolution previews (slower)</div>
              </div>
              <label className="switch">
                <input type="checkbox" />
                <span className="slider"></span>
              </label>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">Auto-Optimize Mesh</div>
                <div className="setting-description">Apply automatic mesh cleanup after generation</div>
              </div>
              <label className="switch">
                <input type="checkbox" defaultChecked />
                <span className="slider"></span>
              </label>
            </div>
          </div>
          
          {/* Account */}
          <div className="settings-group">
            <div className="setting-row">
              <div>
                <div className="setting-label">Download Preferences</div>
                <div className="setting-description">Default format for model exports</div>
              </div>
              <select style={{ 
                background: 'var(--input-bg)', 
                border: '1px solid var(--border-color)', 
                borderRadius: '8px', 
                padding: '8px 12px', 
                color: 'var(--text-main)'
              }}>
                <option>GLB (Recommended)</option>
                <option>OBJ + MTL</option>
                <option>FBX</option>
                <option>STL</option>
              </select>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">API Access</div>
                <div className="setting-description">Generate API keys for automation</div>
              </div>
              <button className="btn btn-secondary">
                <i className="fa-solid fa-key"></i> Manage Keys
              </button>
            </div>
          </div>
          
          {/* Danger Zone */}
          <div className="settings-group">
            <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#fca5a5' }}>Danger Zone</h3>
            <div className="setting-row">
              <div>
                <div className="setting-label">Clear Cache</div>
                <div className="setting-description">Remove temporary files and previews</div>
              </div>
              <button className="btn btn-secondary">
                <i className="fa-solid fa-trash"></i> Clear
              </button>
            </div>
            <div className="setting-row">
              <div>
                <div className="setting-label">Sign Out</div>
                <div className="setting-description">Log out from all devices</div>
              </div>
              <button 
                className="btn btn-danger"
                onClick={() => {
                  logout();
                  closeModal('settings');
                }}
              >
                <i className="fa-solid fa-right-from-bracket"></i> Sign Out
              </button>
            </div>
          </div>
        </div>
        
        <footer style={{ 
          textAlign: 'center', 
          color: 'var(--text-muted)', 
          fontSize: '13px', 
          marginTop: '40px', 
          paddingTop: '20px', 
          borderTop: '1px solid var(--border-color)' 
        }}>
          Roya Studio v2.1.0 • Settings synced across devices
        </footer>
      </div>
    </div>
  );
}