import { useState } from 'react';

interface FileUploadZoneProps {
  onFileSelect: (file: File) => void;
  accept: string;
  label: string;
  currentFile?: { filename: string; content: string } | null;
  isUploading: boolean;
  disabled?: boolean;
}

export default function FileUploadZone({
  onFileSelect,
  accept,
  label,
  currentFile,
  isUploading,
  disabled = false,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled && !isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (disabled || isUploading) return;

    const files = Array.from(e.dataTransfer.files);
    const validFile = files.find(file => {
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      return accept.split(',').some(a => a.trim() === extension);
    });

    if (validFile) {
      onFileSelect(validFile);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div
      className={`file-upload-zone ${isDragging ? 'dragging' : ''} ${currentFile ? 'has-file' : ''} ${disabled || isUploading ? 'disabled' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id={`file-${label}`}
        accept={accept}
        onChange={handleFileInput}
        disabled={disabled || isUploading}
        className="file-input-hidden"
      />
      
      {currentFile ? (
        <div className="file-preview">
          <div className="file-preview-icon">📄</div>
          <div className="file-preview-info">
            <div className="file-preview-name">{currentFile.filename}</div>
            <div className="file-preview-size">
              {(currentFile.content.length / 1024).toFixed(1)} KB
            </div>
          </div>
          <label htmlFor={`file-${label}`} className="file-change-btn">
            Change File
          </label>
        </div>
      ) : (
        <label htmlFor={`file-${label}`} className="file-upload-label">
          {isUploading ? (
            <>
              <div className="upload-spinner"></div>
              <div className="upload-text">Uploading...</div>
            </>
          ) : (
            <>
              <div className="upload-icon">📁</div>
              <div className="upload-text">
                <strong>Drop your {label} here</strong> or click to browse
              </div>
              <div className="upload-hint">Supports .docx and .doc files</div>
            </>
          )}
        </label>
      )}
    </div>
  );
}
