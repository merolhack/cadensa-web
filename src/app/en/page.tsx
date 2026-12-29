import type { Metadata } from 'next';
import { EnglishLandingPage } from '@/components/EnglishLandingPage';
import { HREFLANG_ALTERNATES, SITE_BASE_URL } from '@/lib/i18n';

export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: 'Cadensa — Find the Rhythm of Your Voice | Stuttering Practice PWA',
  description:
    'Free offline-first speech fluency app featuring 7 evidence-based stuttering therapy techniques (Syllable-Timed Speech, Easy Onset, Van Riper, and Box Breathing).',
  alternates: {
    canonical: `${SITE_BASE_URL}/en`,
    languages: HREFLANG_ALTERNATES,
  },
  openGraph: {
    title: 'Cadensa — Speech Fluency & Stuttering Practice (English)',
    description:
      'Practice 7 evidence-based speech therapy techniques in a calm, non-punitive web app with Zero Trust on-device audio privacy.',
    url: `${SITE_BASE_URL}/en`,
    siteName: 'Cadensa',
    locale: 'en_US',
    type: 'website',
  },
};

export default function EnglishHomePage() {
  return <EnglishLandingPage />;
}
