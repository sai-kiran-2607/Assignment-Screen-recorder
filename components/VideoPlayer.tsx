'use client';

import { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
    videoUrl: string;
    videoId: string;
}

export default function VideoPlayer({ videoUrl, videoId }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasTrackedView, setHasTrackedView] = useState(false);

    useEffect(() => {
        // Track view on mount (only once)
        if (!hasTrackedView) {
            trackView();
            setHasTrackedView(true);
        }
    }, [hasTrackedView]);

    const trackView = async () => {
        try {
            await fetch('/api/analytics/view', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoId }),
            });
        } catch (err) {
            console.error('Failed to track view:', err);
        }
    };

    const handleVideoEnd = async () => {
        const video = videoRef.current;
        if (!video) return;

        // Calculate watch percentage
        const watchPercentage = (video.currentTime / video.duration) * 100;

        try {
            await fetch('/api/analytics/complete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoId, watchPercentage }),
            });
        } catch (err) {
            console.error('Failed to track completion:', err);
        }
    };

    return (
        <div className="video-player">
            <video
                ref={videoRef}
                src={videoUrl}
                controls
                onEnded={handleVideoEnd}
                className="player"
            />

            <style jsx>{`
        .video-player {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .player {
          width: 100%;
          border-radius: 8px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.2);
          background: #000;
        }
      `}</style>
        </div>
    );
}
