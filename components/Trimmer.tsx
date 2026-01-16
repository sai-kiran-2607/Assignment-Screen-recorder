'use client';

import { useState, useEffect } from 'react';
import { trimVideo, getVideoDuration } from '@/lib/ffmpeg';

interface TrimmerProps {
    videoBlob: Blob;
    onTrimComplete: (trimmedBlob: Blob, format: 'webm' | 'mp4') => void;
}

export default function Trimmer({ videoBlob, onTrimComplete }: TrimmerProps) {
    const [startTime, setStartTime] = useState(0);
    const [endTime, setEndTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [trimmedBlob, setTrimmedBlob] = useState<Blob | null>(null);
    const [outputFormat, setOutputFormat] = useState<'webm' | 'mp4'>('webm');
    const [error, setError] = useState('');

    useEffect(() => {
        // Get video duration on mount
        getVideoDuration(videoBlob).then(dur => {
            setDuration(dur);
            setEndTime(dur);
        });
    }, [videoBlob]);

    const handleTrim = async () => {
        if (startTime >= endTime) {
            setError('Start time must be less than end time');
            return;
        }

        if (endTime > duration) {
            setError('End time cannot exceed video duration');
            return;
        }

        setError('');
        setIsProcessing(true);
        setProgress(0);

        try {
            const trimmed = await trimVideo(
                videoBlob,
                startTime,
                endTime,
                outputFormat,
                (prog) => setProgress(prog)
            );

            setTrimmedBlob(trimmed);
            onTrimComplete(trimmed, outputFormat);
            setIsProcessing(false);
        } catch (err) {
            setError('Failed to trim video. Please try again.');
            console.error('Trim error:', err);
            setIsProcessing(false);
        }
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="trimmer">
            <h2>Step 2: Trim Your Video</h2>

            <div className="preview">
                <video
                    src={URL.createObjectURL(videoBlob)}
                    controls
                    className="video-preview"
                />
                <p className="duration">Duration: {formatTime(duration)}</p>
            </div>

            {error && (
                <div className="error">{error}</div>
            )}

            <div className="trim-controls">
                <div className="input-group">
                    <label>
                        Start Time (seconds):
                        <input
                            type="number"
                            min="0"
                            max={duration}
                            step="0.1"
                            value={startTime}
                            onChange={(e) => setStartTime(parseFloat(e.target.value))}
                            disabled={isProcessing}
                        />
                        <span className="time-display">{formatTime(startTime)}</span>
                    </label>
                </div>

                <div className="input-group">
                    <label>
                        End Time (seconds):
                        <input
                            type="number"
                            min="0"
                            max={duration}
                            step="0.1"
                            value={endTime}
                            onChange={(e) => setEndTime(parseFloat(e.target.value))}
                            disabled={isProcessing}
                        />
                        <span className="time-display">{formatTime(endTime)}</span>
                    </label>
                </div>

                <div className="input-group">
                    <label>
                        Output Format:
                        <select
                            value={outputFormat}
                            onChange={(e) => setOutputFormat(e.target.value as 'webm' | 'mp4')}
                            disabled={isProcessing}
                        >
                            <option value="webm">WebM (faster)</option>
                            <option value="mp4">MP4 (better compatibility)</option>
                        </select>
                    </label>
                </div>

                <button
                    onClick={handleTrim}
                    disabled={isProcessing}
                    className="btn btn-primary"
                >
                    {isProcessing ? '⏳ Processing...' : '✂️ Trim Video'}
                </button>

                {isProcessing && (
                    <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${progress}%` }}>
                            {progress}%
                        </div>
                    </div>
                )}
            </div>

            {trimmedBlob && (
                <div className="result">
                    <h3>Trimmed Preview</h3>
                    <video
                        src={URL.createObjectURL(trimmedBlob)}
                        controls
                        className="video-preview"
                    />
                    <p className="success">✓ Video trimmed! Proceed to upload.</p>
                </div>
            )}

            <style jsx>{`
        .trimmer {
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
        
        .duration {
          color: #6b7280;
          margin-top: 0.5rem;
        }
        
        .error {
          background: #fee;
          color: #c00;
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 1rem;
        }
        
        .trim-controls {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .input-group {
          display: flex;
          flex-direction: column;
        }
        
        .input-group label {
          font-weight: 600;
          color: #374151;
          margin-bottom: 0.5rem;
        }
        
        .input-group input,
        .input-group select {
          padding: 0.5rem;
          border: 1px solid #d1d5db;
          border-radius: 4px;
          font-size: 1rem;
        }
        
        .time-display {
          margin-left: 1rem;
          color: #6b7280;
          font-weight: normal;
        }
        
        .btn {
          padding: 0.75rem 1.5rem;
          font-size: 1rem;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
          margin-top: 1rem;
        }
        
        .btn-primary {
          background: #2563eb;
          color: white;
        }
        
        .btn-primary:hover:not(:disabled) {
          background: #1d4ed8;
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
        
        .result {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid #e5e7eb;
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
