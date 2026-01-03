import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ModalProvider } from './context/ModalContext';
import MainLayout from './components/layout/MainLayout';
import MainPage from './pages/MainPage';
import PlansModal from './components/modals/PlansModal';
import SettingsModal from './components/modals/SettingsModal';
import CreateProjectModal from './components/modals/CreateProjectModal'; // Add this import


// Add this temporary test at the top of your App component
<div style={{ padding: '20px', background: 'black', color: 'white' }}>
  <h3>Font Awesome Test:</h3>
  <i className="fas fa-house"></i> Home | 
  <i className="fas fa-rocket"></i> Plans | 
  <i className="fas fa-gear"></i> Settings | 
  <i className="fas fa-paperclip"></i> Attach | 
  <i className="fas fa-microphone"></i> Mic | 
  <i className="fas fa-arrow-up"></i> Send
</div>

export default function App() {
  return (
    <AuthProvider>
      <ModalProvider>
        <MainLayout>
          <MainPage />
        </MainLayout>
        
        <PlansModal />
        <SettingsModal />
        <CreateProjectModal />
      </ModalProvider>
    </AuthProvider>
  );
}