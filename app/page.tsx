'use client';

import { useState } from 'react';
import Recorder from '@/components/Recorder';
import Trimmer from '@/components/Trimmer';
import Uploader from '@/components/Uploader';
import { RecordingStep } from '@/types';

export default function HomePage() {
  const [currentStep, setCurrentStep] = useState<RecordingStep>('record');
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
  const [outputFormat, setOutputFormat] = useState<'webm' | 'mp4'>('webm');

  const handleRecordingComplete = (blob: Blob) => {
    setRecordedBlob(blob);
    setCurrentStep('trim');
  };

  const handleTrimComplete = (blob: Blob, format: 'webm' | 'mp4') => {
    setTrimmedBlob(blob);
    setOutputFormat(format);
    setCurrentStep('upload');
  };

  const resetFlow = () => {
    setCurrentStep('record');
    setRecordedBlob(null);
    setTrimmedBlob(null);
  };

  return (
    <main className="container">
      <header className="header">
        <h1>🎥 Screen Recorder MVP</h1>
        <p className="subtitle">
          Record, trim, and share your screen recordings with analytics
        </p>
      </header>

      <div className="progress-indicator">
        <div className={`step ${currentStep === 'record' ? 'active' : 'complete'}`}>
          1. Record
        </div>
        <div className={`step ${currentStep === 'trim' ? 'active' : currentStep === 'upload' || currentStep === 'complete' ? 'complete' : ''}`}>
          2. Trim
        </div>
        <div className={`step ${currentStep === 'upload' || currentStep === 'complete' ? 'active' : ''}`}>
          3. Upload
        </div>
      </div>

      {currentStep === 'record' && (
        <Recorder onRecordingComplete={handleRecordingComplete} />
      )}

      {currentStep === 'trim' && recordedBlob && (
        <Trimmer
          videoBlob={recordedBlob}
          onTrimComplete={handleTrimComplete}
        />
      )}

      {(currentStep === 'upload' || currentStep === 'complete') && trimmedBlob && (
        <Uploader videoBlob={trimmedBlob} format={outputFormat} />
      )}

      {currentStep !== 'record' && (
        <button onClick={resetFlow} className="reset-btn">
          ← Start New Recording
        </button>
      )}

      <footer className="footer">
        <p>
          Built with Next.js, TypeScript, and ffmpeg.wasm |
          <a href="https://github.com" target="_blank" rel="noopener noreferrer"> View Source</a>
        </p>
      </footer>

      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        .header {
          text-align: center;
          margin-bottom: 3rem;
        }
        
        .header h1 {
          font-size: 2.5rem;
          color: #111827;
          margin-bottom: 0.5rem;
        }
        
        .subtitle {
          font-size: 1.125rem;
          color: #6b7280;
        }
        
        .progress-indicator {
          display: flex;
          justify-content: center;
          gap: 2rem;
          margin-bottom: 3rem;
          padding: 1.5rem;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .step {
          padding: 0.75rem 1.5rem;
          border-radius: 6px;
          font-weight: 600;
          color: #9ca3af;
          background: #f3f4f6;
          transition: all 0.3s;
        }
        
        .step.active {
          background: #2563eb;
          color: white;
        }
        
        .step.complete {
          background: #059669;
          color: white;
        }
        
        .reset-btn {
          display: block;
          margin: 2rem auto;
          padding: 0.75rem 1.5rem;
          background: #6b7280;
          color: white;
          border: none;
          border-radius: 6px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .reset-btn:hover {
          background: #4b5563;
        }
        
        .footer {
          margin-top: 4rem;
          padding-top: 2rem;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 0.875rem;
        }
        
        .footer a {
          color: #2563eb;
          text-decoration: none;
        }
        
        .footer a:hover {
          text-decoration: underline;
        }
      `}</style>
    </main>
  );
}
