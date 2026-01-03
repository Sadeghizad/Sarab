import React, { createContext, useContext, useState } from 'react';

const ModalContext = createContext();

export function useModal() {
  return useContext(ModalContext);
}

export function ModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState({
    plans: false,
    settings: false,
    createProject: false
  });

  const openModal = (modalName) => {
    setIsOpen(prev => ({ ...prev, [modalName]: true }));
  };

  const closeModal = (modalName) => {
    setIsOpen(prev => ({ ...prev, [modalName]: false }));
  };

  const value = {
    modals: isOpen,
    openModal,
    closeModal
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
    </ModalContext.Provider>
  );
}