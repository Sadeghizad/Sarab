import { useState, useEffect } from 'react';

// NAMED EXPORT to match your MainPage import
export const useChatFlow = (activeProjectId, projectFiles) => {
  const [history, setHistory] = useState([]);
  const [step, setStep] = useState('initial'); // initial, cards, images, video
  const [isLoading, setIsLoading] = useState(false);
  const [currentCards, setCurrentCards] = useState([]);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  
  // Persistent Lock State
  const [inputLocks, setInputLocks] = useState({}); 

  // Load History & Locks
  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('roya_chat_history_v1') || '{}');
    const savedLocks = JSON.parse(localStorage.getItem('roya_input_locks') || '{}');
    
    if (activeProjectId) {
      setHistory(savedHistory[activeProjectId] || []);
      // If we have history, determine step logic roughly or default to initial
      if (savedHistory[activeProjectId]?.length > 0) {
         // simplified recovery logic
      }
    }
    setInputLocks(savedLocks);
  }, [activeProjectId]);

  // Save History & Locks
  useEffect(() => {
    if (!activeProjectId) return;
    
    const savedHistory = JSON.parse(localStorage.getItem('roya_chat_history_v1') || '{}');
    savedHistory[activeProjectId] = history;
    localStorage.setItem('roya_chat_history_v1', JSON.stringify(savedHistory));

    localStorage.setItem('roya_input_locks', JSON.stringify(inputLocks));
  }, [history, activeProjectId, inputLocks]);

  // Lock Helper
  const lockInput = () => {
    if (!activeProjectId) return;
    setInputLocks(prev => ({ ...prev, [activeProjectId]: true }));
  };

  const isInputLocked = activeProjectId ? (inputLocks[activeProjectId] || false) : false;

  const addMessage = (projectId, text, sender) => {
    if (projectId !== activeProjectId) return;
    const msg = { id: Date.now(), text, sender, timestamp: new Date() };
    setHistory(prev => [...prev, msg]);
  };

  const initChatForNewProject = (projectId) => {
    // Reset specific states if needed
    setStep('initial');
  };

  // --- LOGIC FLOWS ---

  const startVideoGeneration = () => {
    setStep('video');
    setIsLoading(true);
    addMessage(activeProjectId, "Generating your video... this may take a moment.", 'system');
    
    // Simulate generation
    setTimeout(() => {
        setIsLoading(false);
        setGeneratedVideoUrl("https://www.w3schools.com/html/mov_bbb.mp4");
        setIsVideoReady(true);
        addMessage(activeProjectId, "Video generation complete!", 'system');
    }, 3000);
  };

  const handleConfirmCards = () => {
    // REQUIREMENT FIX: Check if files exist
    const files = projectFiles[activeProjectId] || [];
    
    if (files.length > 0) {
        // Files exist: Go to Images step (which auto-skips via UI or user click)
        setStep('images');
        addMessage(activeProjectId, "Analyzing your uploaded files for scene generation...", 'system');
    } else {
        // No files: Skip images, go straight to video
        // (User requested removing error message, so we just proceed)
        startVideoGeneration();
    }
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    // 1. User Message
    addMessage(activeProjectId, text, 'user');
    setIsLoading(true);
    
    // 2. Lock Input immediately (REQUIREMENT FIX)
    lockInput();

    // 3. Simulate AI processing
    setTimeout(() => {
      setIsLoading(false);
      
      if (step === 'initial') {
        setStep('cards');
        const mockCards = [
           { id: 1, title: 'Concept A', description: 'Based on your prompt...' },
           { id: 2, title: 'Concept B', description: 'Alternative approach...' },
           { id: 3, title: 'Concept C', description: 'Creative twist...' },
        ];
        setCurrentCards(mockCards);
        addMessage(activeProjectId, "I've generated some concepts based on your input:", 'bot');
      }
    }, 1500);
  };

  const handleRegenerateCards = () => {
     setIsLoading(true);
     setCurrentCards([]);
     setTimeout(() => {
        setIsLoading(false);
        setCurrentCards([
           { id: 4, title: 'New Concept D', description: 'Regenerated idea...' },
           { id: 5, title: 'New Concept E', description: 'Another take...' },
        ]);
     }, 1500);
  };

  return {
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
    startVideoGeneration,
    setGenerationStep: setStep
  };
};
