/**
 * FFmpeg.wasm wrapper for client-side video processing
 * Handles loading, trimming, and format conversion
 */

import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

let ffmpegInstance: FFmpeg | null = null;

/**
 * Load FFmpeg.wasm (one-time initialization)
 * Downloads ~30MB of WASM files
 */
export async function loadFFmpeg(
    onProgress?: (progress: number) => void
): Promise<FFmpeg> {
    if (ffmpegInstance) {
        return ffmpegInstance;
    }

    const ffmpeg = new FFmpeg();

    // Set up progress logging
    ffmpeg.on('log', ({ message }) => {
        console.log('[FFmpeg]', message);
    });

    if (onProgress) {
        ffmpeg.on('progress', ({ progress }) => {
            onProgress(Math.round(progress * 100));
        });
    }

    // Load FFmpeg core from CDN
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    await ffmpeg.load({
        coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    ffmpegInstance = ffmpeg;
    return ffmpeg;
}

/**
 * Trim video using FFmpeg
 * @param inputBlob - Original video blob
 * @param startTime - Start time in seconds
 * @param endTime - End time in seconds
 * @param outputFormat - Output format (webm or mp4)
 * @returns Trimmed video blob
 */
export async function trimVideo(
    inputBlob: Blob,
    startTime: number,
    endTime: number,
    outputFormat: 'webm' | 'mp4' = 'webm',
    onProgress?: (progress: number) => void
): Promise<Blob> {
    const ffmpeg = await loadFFmpeg(onProgress);

    // Convert blob to Uint8Array
    const inputData = new Uint8Array(await inputBlob.arrayBuffer());

    // Write input file to FFmpeg virtual filesystem
    const inputName = 'input.webm';
    const outputName = `output.${outputFormat}`;
    await ffmpeg.writeFile(inputName, inputData);

    // Calculate duration
    const duration = endTime - startTime;

    // Run FFmpeg trim command
    // -ss: start time, -t: duration, -c copy: copy codec (fast, no re-encoding)
    // For cross-browser compatibility, we re-encode for mp4
    const codec = outputFormat === 'mp4' ? ['-c:v', 'libx264', '-c:a', 'aac'] : ['-c', 'copy'];

    await ffmpeg.exec([
        '-i', inputName,
        '-ss', startTime.toString(),
        '-t', duration.toString(),
        ...codec,
        outputName,
    ]);

    // Read output file from virtual filesystem
    const outputData = await ffmpeg.readFile(outputName);

    // Clean up virtual filesystem
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);

    // Convert Uint8Array back to Blob
    const mimeType = outputFormat === 'mp4' ? 'video/mp4' : 'video/webm';
    return new Blob([outputData as any], { type: mimeType });
}

/**
 * Get video duration (useful for validation)
 */
export async function getVideoDuration(blob: Blob): Promise<number> {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';

        video.onloadedmetadata = () => {
            window.URL.revokeObjectURL(video.src);
            resolve(video.duration);
        };

        video.onerror = () => {
            reject(new Error('Failed to load video metadata'));
        };

        video.src = URL.createObjectURL(blob);
    });
}
