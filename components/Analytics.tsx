'use client';

import { useEffect, useState } from 'react';
import { AnalyticsData } from '@/types';

interface AnalyticsProps {
    videoId: string;
}

export default function Analytics({ videoId }: AnalyticsProps) {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();

        // Auto-refresh every 10 seconds
        const interval = setInterval(fetchAnalytics, 10000);
        return () => clearInterval(interval);
    }, [videoId]);

    const fetchAnalytics = async () => {
        try {
            const response = await fetch(`/api/videos/${videoId}`);
            const data = await response.json();
            setAnalytics(data.analytics);
            setIsLoading(false);
        } catch (err) {
            console.error('Failed to fetch analytics:', err);
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return <div className="analytics loading">Loading analytics...</div>;
    }

    if (!analytics) {
        return null;
    }

    return (
        <div className="analytics">
            <h3>📊 Video Analytics</h3>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{analytics.views}</div>
                    <div className="stat-label">Total Views</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{analytics.completions}</div>
                    <div className="stat-label">Completions</div>
                </div>

                <div className="stat-card">
                    <div className="stat-value">{analytics.completionRate.toFixed(1)}%</div>
                    <div className="stat-label">Completion Rate</div>
                </div>
            </div>

            <p className="last-updated">
                Last updated: {new Date(analytics.lastUpdated).toLocaleString()}
            </p>

            <style jsx>{`
        .analytics {
          background: #f9fafb;
          padding: 2rem;
          border-radius: 8px;
          margin-top: 2rem;
        }
        
        .analytics.loading {
          text-align: center;
          color: #6b7280;
        }
        
        h3 {
          margin-top: 0;
          color: #111827;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin: 1.5rem 0;
        }
        
        .stat-card {
          background: white;
          padding: 1.5rem;
          border-radius: 6px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          text-align: center;
        }
        
        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #2563eb;
          margin-bottom: 0.5rem;
        }
        
        .stat-label {
          font-size: 0.875rem;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .last-updated {
          font-size: 0.875rem;
          color: #6b7280;
          text-align: center;
          margin-top: 1rem;
        }
      `}</style>
        </div>
    );
}
