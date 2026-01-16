'use client';

import { useState } from 'react';
import { UploadResponse } from '@/types';

interface UploaderProps {
    videoBlob: Blob;
    format: 'webm' | 'mp4';
}

export default function Uploader({ videoBlob, format }: UploaderProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null);
    const [error, setError] = useState('');

    const handleUpload = async () => {
        setIsUploading(true);
        setProgress(0);
        setError('');

        try {
            const formData = new FormData();
            formData.append('video', videoBlob, `recording.${format}`);
            formData.append('format', format);

            const xhr = new XMLHttpRequest();

            // Track upload progress
            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable) {
                    const percentComplete = Math.round((e.loaded / e.total) * 100);
                    setProgress(percentComplete);
                }
            });

            // Handle completion
            xhr.addEventListener('load', () => {
                if (xhr.status === 200) {
                    const response: UploadResponse = JSON.parse(xhr.responseText);
                    setUploadResult(response);
                    setIsUploading(false);
                } else {
                    setError('Upload failed. Please try again.');
                    setIsUploading(false);
                }
            });

            // Handle errors
            xhr.addEventListener('error', () => {
                setError('Network error. Please check your connection.');
                setIsUploading(false);
            });

            xhr.open('POST', '/api/upload');
            xhr.send(formData);
        } catch (err) {
            setError('Upload failed. Please try again.');
            setIsUploading(false);
            console.error('Upload error:', err);
        }
    };

    const copyToClipboard = () => {
        if (uploadResult?.shareUrl) {
            navigator.clipboard.writeText(uploadResult.shareUrl);
            alert('Share link copied to clipboard!');
        }
    };

    return (
        <div className="uploader">
            <h2>Step 3: Upload & Share</h2>

            <div className="preview">
                <video
                    src={URL.createObjectURL(videoBlob)}
                    controls
                    className="video-preview"
                />
                <p className="file-info">
                    Format: {format.toUpperCase()} | Size: {(videoBlob.size / 1024 / 1024).toFixed(2)} MB
                </p>
            </div>

            {error && (
                <div className="error">{error}</div>
            )}

            {!uploadResult && (
                <button
                    onClick={handleUpload}
                    disabled={isUploading}
                    className="btn btn-primary"
                >
                    {isUploading ? '⏳ Uploading...' : '☁️ Upload Video'}
                </button>
            )}

            {isUploading && (
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${progress}%` }}>
                        {progress}%
                    </div>
                </div>
            )}

            {uploadResult?.success && (
                <div className="success-result">
                    <h3>✓ Upload Complete!</h3>
                    <div className="share-link">
                        <input
                            type="text"
                            value={uploadResult.shareUrl}
                            readOnly
                            className="link-input"
                        />
                        <button onClick={copyToClipboard} className="btn btn-secondary">
                            📋 Copy Link
                        </button>
                    </div>
                    <a
                        href={uploadResult.shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                    >
                        🔗 Open Share Page
                    </a>
                </div>
            )}

            <style jsx>{`
        .uploader {
          padding: 2rem;
          background: #f9fafb;
          border-radius: 8px;
          margin-bottom: 2rem;
        }
        
        h2 {
          margin-top: 0;
          color: #111827;
        }
        
        .preview {
          margin-bottom: 2rem;
        }
        
        .video-preview {
          width: 100%;
          max-width: 800px;
          border-radius: 8px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        
        .file-info {
          color: #6b7280;
          margin-top: 0.5rem;
          font-size: 0.9rem;
        }
        
        .error {
          background: #fee;
          color: #c00;
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 1rem;
        }
        
        .btn {
          padding: 0.75rem 1.5rem;
          font-size: 1rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
          text-decoration: none;
          display: inline-block;
        }
        
        .btn-primary {
          background: #2563eb;
          color: white;
        }
        
        .btn-primary:hover:not(:disabled) {
          background: #1d4ed8;
        }
        
        .btn-secondary {
          background: #6b7280;
          color: white;
        }
        
        .btn-secondary:hover {
          background: #4b5563;
        }
        
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .progress-bar {
          margin-top: 1rem;
          background: #e5e7eb;
          border-radius: 4px;
          overflow: hidden;
          height: 2rem;
        }
        
        .progress-fill {
          background: #2563eb;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          transition: width 0.3s;
        }
        
        .success-result {
          background: #ecfdf5;
          padding: 2rem;
          border-radius: 8px;
          border: 2px solid #059669;
        }
        
        .success-result h3 {
          color: #059669;
          margin-top: 0;
        }
        
        .share-link {
          display: flex;
          gap: 1rem;
          margin: 1.5rem 0;
        }
        
        .link-input {
          flex: 1;
          padding: 0.75rem;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 0.9rem;
          font-family: monospace;
        }
      `}</style>
        </div>
    );
}
