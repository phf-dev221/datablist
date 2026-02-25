import { useState } from 'react';
import './FileUpload.css';

const FileUpload = ({ onFileSelect, acceptedTypes = '.csv,.xlsx,.json' }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  return (
    <div className="file-upload-container">
      <div
        className={`file-upload-dropzone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-input"
          className="file-upload-input"
          accept={acceptedTypes}
          onChange={handleChange}
        />
        <label htmlFor="file-input" className="file-upload-label">
          {selectedFile ? (
            <>
              <div className="file-icon">📄</div>
              <p className="file-name">{selectedFile.name}</p>
              <p className="file-size">{(selectedFile.size / 1024).toFixed(2)} KB</p>
            </>
          ) : (
            <>
              <div className="upload-icon">↑</div>
              <p className="upload-text">Drop your file here or click to browse</p>
              <p className="upload-hint">Supports CSV, Excel, and JSON files</p>
            </>
          )}
        </label>
      </div>
    </div>
  );
};

export default FileUpload;
