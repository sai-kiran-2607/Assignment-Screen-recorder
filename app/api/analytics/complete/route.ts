import { NextRequest, NextResponse } from 'next/server';
import { recordCompletion } from '@/lib/analytics';

export async function POST(request: NextRequest) {
    try {
        const { videoId, watchPercentage } = await request.json();

        if (!videoId || watchPercentage === undefined) {
            return NextResponse.json(
                { error: 'Video ID and watch percentage required' },
                { status: 400 }
            );
        }

        const analytics = await recordCompletion(videoId, watchPercentage);
        return NextResponse.json(analytics);
    } catch (error) {
        console.error('Track completion error:', error);
        return NextResponse.json(
            { error: 'Failed to track completion' },
            { status: 500 }
        );
    }
}
