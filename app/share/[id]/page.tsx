import { Metadata } from 'next';
import { getMetadata } from '@/lib/storage';
import SharePageClient from '@/components/SharePageClient';

interface SharePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { id } = await params;
  const metadata = await getMetadata(id);

  return {
    title: metadata ? `Shared Video - ${metadata.id}` : 'Video Not Found',
    description: 'Watch this shared screen recording',
  };
}

export default async function SharePage({ params }: SharePageProps) {
  const { id } = await params;

  // Fetch video data on server side
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const response = await fetch(`${baseUrl}/api/videos/${id}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    return (
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        textAlign: 'center',
        paddingTop: '4rem'
      }}>
        <h1 style={{ fontSize: '4rem', color: '#dc2626', marginBottom: '1rem' }}>404</h1>
        <p style={{ fontSize: '1.5rem', color: '#6b7280', marginBottom: '2rem' }}>Video not found</p>
        <a
          href="/"
          style={{
            display: 'inline-block',
            padding: '0.75rem 1.5rem',
            background: '#2563eb',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            fontWeight: '600'
          }}
        >
          ← Back to Home
        </a>
      </div>
    );
  }

  const data = await response.json();

  return <SharePageClient data={data} videoId={id} />;
}
