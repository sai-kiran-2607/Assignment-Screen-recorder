import { NextRequest, NextResponse } from 'next/server';
import { getMetadata, getPublicVideoUrl, videoExists } from '@/lib/storage';
import { getAnalytics } from '@/lib/analytics';
import { VideoResponse } from '@/types';

interface RouteParams {
    params: Promise<{ id: string }>;
}

export async function GET(
    request: NextRequest,
    context: RouteParams
) {
    try {
        const { id } = await context.params;

        // Get metadata
        const metadata = await getMetadata(id);
        if (!metadata) {
            return NextResponse.json(
                { error: 'Video not found' },
                { status: 404 }
            );
        }

        // Verify video file exists
        const exists = await videoExists(id, metadata.format);
        if (!exists) {
            return NextResponse.json(
                { error: 'Video file not found' },
                { status: 404 }
            );
        }

        // Get analytics
        const analytics = await getAnalytics(id);
        if (!analytics) {
            return NextResponse.json(
                { error: 'Analytics not found' },
                { status: 404 }
            );
        }

        // Get public video URL
        const videoUrl = getPublicVideoUrl(id, metadata.format);

        const response: VideoResponse = {
            metadata,
            analytics,
            videoUrl,
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Get video error:', error);
        return NextResponse.json(
            { error: 'Failed to retrieve video' },
            { status: 500 }
        );
    }
}
