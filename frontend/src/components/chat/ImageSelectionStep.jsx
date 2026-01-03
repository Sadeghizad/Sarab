import React, { useState } from 'react';

export default function ImageSelectionStep({ onConfirmSelection, onRegenerateImage }) {
  const [selectedImages, setSelectedImages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock image URLs - in a real app, these would come from API
  const mockImages = [
    '/assets/images/mock1.jpg',
    '/assets/images/mock2.jpg',
    '/assets/images/mock3.jpg'
  ];

  const handleImageSelect = (index) => {
    const newSelection = [...selectedImages];
    if (newSelection.includes(index)) {
      newSelection.splice(newSelection.indexOf(index), 1);
    } else {
      newSelection.push(index);
    }
    setSelectedImages(newSelection);
  };

  const handleRegenerate = (index) => {
    if (onRegenerateImage) onRegenerateImage(index);
    // In a real app, this would call an API to regenerate a specific image
  };

  const handleConfirm = () => {
    setIsLoading(true);
    if (onConfirmSelection) {
      // Simulate generation time
      setTimeout(() => {
        onConfirmSelection(selectedImages);
        setIsLoading(false);
      }, 2000);
    }
  };

  return (
    <div className="image-selection-container">
      <h3 className="selection-title">Generated Image Options</h3>
      <p className="selection-subtitle">Select the images you'd like to include in your final video</p>
      
      <div className="image-grid">
        {mockImages.map((imageUrl, index) => (
          <div 
            key={index} 
            className={`image-card ${selectedImages.includes(index) ? 'selected' : ''}`}
            onClick={() => handleImageSelect(index)}
          >
            <div className="image-preview">
              <img src={imageUrl} alt={`Option ${index + 1}`} />
              {selectedImages.includes(index) && (
                <div className="selection-overlay">
                  <i className="fa-solid fa-check check-icon"></i>
                </div>
              )}
            </div>
            <div className="image-footer">
              <span className="image-label">Option {index + 1}</span>
              <button 
                className="regenerate-image-btn" 
                onClick={(e) => {
                  e.stopPropagation();
                  handleRegenerate(index);
                }}
              >
                <i className="fa-solid fa-rotate"></i> Regenerate
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {selectedImages.length > 0 && (
        <div className="selection-summary">
          <p>{selectedImages.length} image(s) selected</p>
          <button 
            className="confirm-selection-btn"
            onClick={handleConfirm}
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="loading-spinner"></span>
            ) : (
              <>
                <i className="fa-solid fa-video"></i> Generate Video
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}