/**
 * File storage abstraction layer
 * MVP: Local filesystem
 * Production: Swap for S3/R2/GCS
 */

import fs from 'fs/promises';
import path from 'path';
import { VideoMetadata } from '@/types';

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');
const METADATA_DIR = path.join(process.cwd(), 'data', 'metadata');

// Ensure directories exist
export async function ensureDirectories() {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.mkdir(METADATA_DIR, { recursive: true });
}

/**
 * Save video file to storage
 */
export async function saveVideo(
    id: string,
    buffer: Buffer,
    format: 'webm' | 'mp4'
): Promise<string> {
    await ensureDirectories();
    const filename = `${id}.${format}`;
    const filepath = path.join(UPLOAD_DIR, filename);
    await fs.writeFile(filepath, buffer);
    return filename;
}

/**
 * Get video file path
 */
export function getVideoPath(id: string, format: 'webm' | 'mp4'): string {
    return path.join(UPLOAD_DIR, `${id}.${format}`);
}

/**
 * Check if video exists
 */
export async function videoExists(id: string, format: 'webm' | 'mp4'): Promise<boolean> {
    try {
        const filepath = getVideoPath(id, format);
        await fs.access(filepath);
        return true;
    } catch {
        return false;
    }
}

/**
 * Delete video file
 */
export async function deleteVideo(id: string, format: 'webm' | 'mp4'): Promise<void> {
    const filepath = getVideoPath(id, format);
    await fs.unlink(filepath);
}

/**
 * Save video metadata
 */
export async function saveMetadata(metadata: VideoMetadata): Promise<void> {
    await ensureDirectories();
    const filepath = path.join(METADATA_DIR, `${metadata.id}.json`);
    await fs.writeFile(filepath, JSON.stringify(metadata, null, 2));
}

/**
 * Get video metadata
 */
export async function getMetadata(id: string): Promise<VideoMetadata | null> {
    try {
        const filepath = path.join(METADATA_DIR, `${id}.json`);
        const data = await fs.readFile(filepath, 'utf-8');
        return JSON.parse(data);
    } catch {
        return null;
    }
}

/**
 * Get public URL for video
 */
export function getPublicVideoUrl(id: string, format: 'webm' | 'mp4'): string {
    return `/uploads/${id}.${format}`;
}
