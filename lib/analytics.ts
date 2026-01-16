/**
 * Analytics persistence layer
 * MVP: JSON files
 * Production: PostgreSQL/Redis
 */

import fs from 'fs/promises';
import path from 'path';
import { AnalyticsData } from '@/types';

const ANALYTICS_DIR = path.join(process.cwd(), 'data', 'analytics');

// Ensure directory exists
async function ensureAnalyticsDir() {
    await fs.mkdir(ANALYTICS_DIR, { recursive: true });
}

/**
 * Initialize analytics for a new video
 */
export async function initAnalytics(videoId: string): Promise<void> {
    await ensureAnalyticsDir();

    const analytics: AnalyticsData = {
        videoId,
        views: 0,
        completions: 0,
        completionRate: 0,
        lastUpdated: new Date().toISOString(),
    };

    const filepath = path.join(ANALYTICS_DIR, `${videoId}.json`);
    await fs.writeFile(filepath, JSON.stringify(analytics, null, 2));
}

/**
 * Get analytics for a video
 */
export async function getAnalytics(videoId: string): Promise<AnalyticsData | null> {
    try {
        const filepath = path.join(ANALYTICS_DIR, `${videoId}.json`);
        const data = await fs.readFile(filepath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return null;
    }
}

/**
 * Increment view count
 */
export async function incrementViews(videoId: string): Promise<AnalyticsData> {
    const analytics = await getAnalytics(videoId);

    if (!analytics) {
        throw new Error('Analytics not found');
    }

    analytics.views += 1;
    analytics.lastUpdated = new Date().toISOString();

    const filepath = path.join(ANALYTICS_DIR, `${videoId}.json`);
    await fs.writeFile(filepath, JSON.stringify(analytics, null, 2));

    return analytics;
}

/**
 * Record video completion
 * Only counts as completion if watchPercentage >= 90%
 */
export async function recordCompletion(
    videoId: string,
    watchPercentage: number
): Promise<AnalyticsData> {
    const analytics = await getAnalytics(videoId);

    if (!analytics) {
        throw new Error('Analytics not found');
    }

    // Only count as completion if user watched >= 90%
    if (watchPercentage >= 90) {
        analytics.completions += 1;
    }

    // Calculate completion rate
    if (analytics.views > 0) {
        analytics.completionRate = (analytics.completions / analytics.views) * 100;
    }

    analytics.lastUpdated = new Date().toISOString();

    const filepath = path.join(ANALYTICS_DIR, `${videoId}.json`);
    await fs.writeFile(filepath, JSON.stringify(analytics, null, 2));

    return analytics;
}
