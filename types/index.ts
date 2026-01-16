/**
 * Shared TypeScript types for the Screen Recorder MVP
 */

export interface VideoMetadata {
    id: string;
    filename: string;
    uploadDate: string;
    duration?: number;
    format: 'webm' | 'mp4';
    size: number;
}

export interface AnalyticsData {
    videoId: string;
    views: number;
    completions: number;
    completionRate: number;
    lastUpdated: string;
}

export interface TrimConfig {
    startTime: number; // in seconds
    endTime: number;   // in seconds
}

export interface UploadResponse {
    success: boolean;
    videoId?: string;
    shareUrl?: string;
    error?: string;
}

export interface VideoResponse {
    metadata: VideoMetadata;
    analytics: AnalyticsData;
    videoUrl: string;
}

export interface AnalyticsUpdateRequest {
    videoId: string;
    watchPercentage?: number;
}

export type RecordingStep = 'record' | 'trim' | 'upload' | 'complete';
