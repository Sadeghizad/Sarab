import React, { useState } from 'react';

export default function CardResponse({ cards, onRegenerate, onConfirm }) {
  const [editingCard, setEditingCard] = useState(null);
  const [cardContents, setCardContents] = useState(cards || [
    "This is card 1 content. Double-click to edit this text.",
    "This is card 2 content. Double-click to edit this text.",
    "This is card 3 content. Double-click to edit this text."
  ]);

  const handleCardDoubleClick = (index) => {
    setEditingCard(index);
  };

  const handleCardBlur = (index) => {
    setEditingCard(null);
  };

  const handleCardChange = (index, content) => {
    const newContents = [...cardContents];
    newContents[index] = content;
    setCardContents(newContents);
  };

  const handleRegenerate = () => {
    if (onRegenerate) onRegenerate();
  };

  const handleConfirm = () => {
    if (onConfirm) onConfirm(cardContents);
  };

  return (
    <div className="card-response">
      <div className="cards-container">
        {cardContents.map((content, index) => (
          <div key={index} className="card">
            <div 
              className={`card-content ${editingCard === index ? 'editing' : ''}`}
              contentEditable={editingCard === index}
              suppressContentEditableWarning={true}
              onDoubleClick={() => handleCardDoubleClick(index)}
              onBlur={() => handleCardBlur(index)}
              onInput={(e) => handleCardChange(index, e.currentTarget.innerHTML)}
            >
              {content}
            </div>
          </div>
        ))}
      </div>
      
      <div className="response-buttons">
        <button className="regenerate-btn" onClick={handleRegenerate}>
          <i className="fa-solid fa-rotate"></i> Regenerate
        </button>
        <button className="confirm-btn" onClick={handleConfirm}>
          <i className="fa-solid fa-check"></i> Confirm
        </button>
      </div>
    </div>
  );
}