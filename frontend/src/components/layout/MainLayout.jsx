import React from 'react';
import { useModal } from '../../context/ModalContext';
import { useAuth } from '../../context/AuthContext';

export default function MainLayout({ children }) {
  const { openModal } = useModal();
  const { logout, currentUser } = useAuth();

  return (
    <div className="app-container">
      {children}
    </div>
  );
}