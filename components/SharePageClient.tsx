'use client';

import VideoPlayer from '@/components/VideoPlayer';
import Analytics from '@/components/Analytics';
import { VideoResponse } from '@/types';

interface SharePageClientProps {
    data: VideoResponse;
    videoId: string;
}

export default function SharePageClient({ data, videoId }: SharePageClientProps) {
    const { metadata, videoUrl } = data;

    return (
        <main className="container">
            <header className="header">
                <h1>🎥 Shared Screen Recording</h1>
                <p className="video-info">
                    Uploaded {new Date(metadata.uploadDate).toLocaleDateString()} |
                    {metadata.format.toUpperCase()} |
                    {(metadata.size / 1024 / 1024).toFixed(2)} MB
                </p>
            </header>

            <div className="video-section">
                <VideoPlayer videoUrl={videoUrl} videoId={videoId} />
            </div>

            <Analytics videoId={videoId} />

            <div className="actions">
                <a href="/" className="btn btn-primary">
                    Create Your Own Recording
                </a>
            </div>

            <footer className="footer">
                <p>
                    Built with Next.js, TypeScript, and ffmpeg.wasm
                </p>
            </footer>

            <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(to bottom, #f9fafb, #ffffff);
          min-height: 100vh;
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
        
        .video-info {
          font-size: 0.9rem;
          color: #6b7280;
        }
        
        .video-section {
          margin-bottom: 2rem;
        }
        
        .actions {
          text-align: center;
          margin: 3rem 0;
        }
        
        .btn {
          display: inline-block;
          padding: 0.75rem 1.5rem;
          font-size: 1rem;
          border-radius: 6px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s;
        }
        
        .btn-primary {
          background: #2563eb;
          color: white;
        }
        
        .btn-primary:hover {
          background: #1d4ed8;
        }
        
        .footer {
          margin-top: 4rem;
          padding-top: 2rem;
          border-top: 1px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 0.875rem;
        }
      `}</style>
        </main>
    );
}
