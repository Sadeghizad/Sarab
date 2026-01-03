import React, { useState, useRef } from 'react';

export default function MediaUploadArea({ onFileUpload, isUploading }) {
  const [previewFiles, setPreviewFiles] = useState([]);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Create previews
    const previews = files.map(file => {
      if (file.type.startsWith('image/')) {
        return {
          file,
          preview: URL.createObjectURL(file),
          type: 'image'
        };
      } else if (file.type.startsWith('video/')) {
        return {
          file,
          preview: URL.createObjectURL(file),
          type: 'video'
        };
      }
      return {
        file,
        preview: null,
        type: 'file'
      };
    });
    
    setPreviewFiles(previews);
    onFileUpload(files);
  };

  const removeFile = (index) => {
    const newPreviews = [...previewFiles];
    newPreviews.splice(index, 1);
    setPreviewFiles(newPreviews);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="media-upload-area">
      <div className="file-previews-container">
        {previewFiles.map((file, index) => (
          <div key={index} className="file-preview-item">
            {file.type === 'image' && (
              <img src={file.preview} alt={file.file.name} className="file-preview" />
            )}
            {file.type === 'video' && (
              <video src={file.preview} className="file-preview" controls />
            )}
            <div className="file-info">
              <span className="file-name">{file.file.name}</span>
              <span className="file-size">{formatFileSize(file.file.size)}</span>
            </div>
            <button className="remove-file-btn" onClick={() => removeFile(index)}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        ))}
      </div>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
        className="file-input"
      />
      
      <button 
        className="attach-btn" 
        onClick={triggerFileInput}
        disabled={isUploading}
      >
        <i className="fa-solid fa-paperclip"></i>
        {previewFiles.length > 0 ? `(${previewFiles.length})` : 'Attach'}
      </button>
    </div>
  );
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}