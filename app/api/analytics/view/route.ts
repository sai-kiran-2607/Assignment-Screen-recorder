import { NextRequest, NextResponse } from 'next/server';
import { incrementViews } from '@/lib/analytics';

export async function POST(request: NextRequest) {
    try {
        const { videoId } = await request.json();

        if (!videoId) {
            return NextResponse.json(
                { error: 'Video ID required' },
                { status: 400 }
            );
        }

        const analytics = await incrementViews(videoId);
        return NextResponse.json(analytics);
    } catch (error) {
        console.error('Track view error:', error);
        return NextResponse.json(
            { error: 'Failed to track view' },
            { status: 500 }
        );
    }
}
