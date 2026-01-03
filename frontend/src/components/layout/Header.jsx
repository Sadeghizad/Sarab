import React from 'react';

export default function Header({ onPlansClick, onSettingsClick, onLogout, currentUser }) {
  return (
    <header>
      <div className="header-left">
        {/* Home button with icon */}
        <button className="home-btn active" id="homeBtn">
          <i className="fas fa-house"></i>
        </button>
        
        <div className="mode-toggle-wrapper">
          <span>Normal</span>
          <label className="switch">
            <input type="checkbox" id="modeToggle" />
            <span className="slider"></span>
          </label>
          <span>Adv</span>
        </div>
        
        <div className="nav-tabs" id="navContainer">
          <button className="tab-btn active" data-tab="generate">Generate</button>
          <button className="tab-btn advanced-only" data-tab="image">Image</button>
          <button className="tab-btn advanced-only" data-tab="sound">Sound</button>
          <button className="tab-btn advanced-only" data-tab="music">Music</button>
          <button className="tab-btn advanced-only" data-tab="video">Video</button>
        </div>
      </div>
      
      <div className="header-right">
        {/* Plans button with icon */}
        <button className="plans-btn" onClick={onPlansClick}>
          <i className="fas fa-rocket"></i> Plans
        </button>
        
        {/* Settings button with icon */}
        <button className="settings-btn" onClick={onSettingsClick}>
          <i className="fas fa-gear"></i> Settings
        </button>
        
        <div className="user-profile">
          <span>{currentUser?.name || 'User'}</span>
          {/* Logout button with icon */}
          <button className="logout-btn" onClick={onLogout}>
            <i className="fas fa-arrow-right-from-bracket"></i>
          </button>
        </div>
      </div>
    </header>
  );
}