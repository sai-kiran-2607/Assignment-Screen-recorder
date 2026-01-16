import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { saveVideo, saveMetadata, getPublicVideoUrl } from '@/lib/storage';
import { initAnalytics } from '@/lib/analytics';
import { VideoMetadata, UploadResponse } from '@/types';

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const videoFile = formData.get('video') as File;
        const format = formData.get('format') as 'webm' | 'mp4';

        if (!videoFile) {
            return NextResponse.json(
                { success: false, error: 'No video file provided' },
                { status: 400 }
            );
        }

        // Validate file size
        if (videoFile.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { success: false, error: 'File too large (max 500MB)' },
                { status: 400 }
            );
        }

        // Validate MIME type
        const validTypes = ['video/webm', 'video/mp4'];
        if (!validTypes.includes(videoFile.type)) {
            return NextResponse.json(
                { success: false, error: 'Invalid file type' },
                { status: 400 }
            );
        }

        // Generate unique ID
        const videoId = nanoid(12);

        // Convert file to buffer
        const arrayBuffer = await videoFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Save video file
        const filename = await saveVideo(videoId, buffer, format);

        // Create metadata
        const metadata: VideoMetadata = {
            id: videoId,
            filename,
            uploadDate: new Date().toISOString(),
            format,
            size: videoFile.size,
        };

        // Save metadata
        await saveMetadata(metadata);

        // Initialize analytics
        await initAnalytics(videoId);

        // Generate share URL
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ||
            `${request.nextUrl.protocol}//${request.nextUrl.host}`;
        const shareUrl = `${baseUrl}/share/${videoId}`;

        const response: UploadResponse = {
            success: true,
            videoId,
            shareUrl,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json(
            { success: false, error: 'Upload failed' },
            { status: 500 }
        );
    }
}
