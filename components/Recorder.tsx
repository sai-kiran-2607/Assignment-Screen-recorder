'use client';

import { useState, useRef } from 'react';

interface RecorderProps {
  onRecordingComplete: (blob: Blob) => void;
}

export default function Recorder({ onRecordingComplete }: RecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string>('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const startRecording = async () => {
    try {
      setError('');

      // Request screen + audio permissions
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });

      // Optionally add microphone audio
      let audioStream: MediaStream | null = null;
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.warn('Microphone access denied, continuing without mic');
      }

      // Combine streams
      const tracks = [
        ...displayStream.getVideoTracks(),
        ...displayStream.getAudioTracks(),
      ];

      if (audioStream) {
        tracks.push(...audioStream.getAudioTracks());
      }

      const combinedStream = new MediaStream(tracks);
      streamRef.current = combinedStream;

      // Create MediaRecorder
      const mediaRecorder = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp8,opus',
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        onRecordingComplete(blob);

        // Stop all tracks
        combinedStream.getTracks().forEach(track => track.stop());
        if (audioStream) {
          audioStream.getTracks().forEach(track => track.stop());
        }
      };

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);

    } catch (err) {
      setError('Failed to start recording. Please grant screen sharing permissions.');
      console.error('Recording error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="recorder">
      <h2>Step 1: Record Your Screen</h2>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <div className="controls">
        {!isRecording && !recordedBlob && (
          <button onClick={startRecording} className="btn btn-primary">
            🎥 Start Recording
          </button>
        )}

        {isRecording && (
          <div className="recording-indicator">
            <button onClick={stopRecording} className="btn btn-danger">
              ⏹️ Stop Recording
            </button>
            <span className="pulse">● Recording...</span>
          </div>
        )}
      </div>

      {recordedBlob && (
        <div className="preview">
          <h3>Preview</h3>
          <video
            src={URL.createObjectURL(recordedBlob)}
            controls
            className="video-preview"
          />
          <p className="success">✓ Recording complete! Proceed to trimming.</p>
        </div>
      )}

      <style jsx>{`
        .recorder {
          padding: 2rem;
          background: #f9fafb;
          border-radius: 8px;
          margin-bottom: 2rem;
        }
        
        h2 {
          margin-top: 0;
          color: #111827;
        }
        
        .error {
          background: #fee;
          color: #c00;
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 1rem;
        }
        
        .controls {
          margin: 1.5rem 0;
        }
        
        .btn {
          padding: 0.75rem 1.5rem;
          font-size: 1rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        
        .btn-primary {
          background: #2563eb;
          color: white;
        }
        
        .btn-primary:hover {
          background: #1d4ed8;
        }
        
        .btn-danger {
          background: #dc2626;
          color: white;
        }
        
        .btn-danger:hover {
          background: #b91c1c;
        }
        
        .recording-indicator {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .pulse {
          color: #dc2626;
          font-weight: 600;
          animation: pulse 1.5s infinite;
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .preview {
          margin-top: 2rem;
        }
        
        .video-preview {
          width: 100%;
          max-width: 800px;
          border-radius: 8px;
          box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        
        .success {
          color: #059669;
          font-weight: 600;
          margin-top: 1rem;
        }
      `}</style>
    </div>
  );
}
