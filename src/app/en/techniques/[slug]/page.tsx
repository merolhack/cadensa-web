import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ENGLISH_TECHNIQUES,
  SITE_BASE_URL,
  getEnglishTechniqueBySlug,
  getMessages,
} from '@/lib/i18n';
import { Footer } from '@/components/Footer';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return ENGLISH_TECHNIQUES.map((tech) => ({ slug: tech.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tech = getEnglishTechniqueBySlug(slug);

  if (!tech) {
    return { title: 'Technique not found — Cadensa' };
  }

  const canonicalUrl = `${SITE_BASE_URL}/en/techniques/${slug}`;
  const esUrl = `${SITE_BASE_URL}/techniques/${slug}`;

  return {
    title: `${tech.name} — Speech Therapy Guide & Practice | Cadensa`,
    description: `${tech.summary} Step-by-step practice guide, neurobiological rationale, and calm English rhythm phrases.`,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        es: esUrl,
        en: canonicalUrl,
        'x-default': esUrl,
      },
    },
    openGraph: {
      title: `${tech.name} — Cadensa (English)`,
      description: tech.goal,
      url: canonicalUrl,
      siteName: 'Cadensa',
      locale: 'en_US',
      type: 'article',
    },
  };
}

export default async function EnglishTechniquePage({ params }: PageProps) {
  const { slug } = await params;
  const tech = getEnglishTechniqueBySlug(slug);

  if (!tech) {
    notFound();
    return null;
  }

  const t = getMessages('en');
  const canonicalUrl = `${SITE_BASE_URL}/en/techniques/${slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    '@id': canonicalUrl,
    url: canonicalUrl,
    inLanguage: 'en',
    name: `${tech.name} — Speech Therapy Guide`,
    description: tech.summary,
    medicalAudience: {
      '@type': 'MedicalAudience',
      audienceType: 'People who stutter and speech-language pathologists',
    },
    aspect: ['Treatment', 'Overview', 'Training'],
  };

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-zinc-950 text-zinc-100 font-sans p-4 sm:p-8 flex flex-col items-center">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full max-w-5xl mx-auto space-y-8">
        {/* Top Bar (360px safe) */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-900 pb-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/en"
              className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
            >
              Cadensa
            </Link>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono font-semibold">
              English Clinical Guide
            </span>
          </div>

          <nav
            aria-label="English technique navigation"
            className="flex flex-wrap items-center gap-2 max-w-full"
          >
            <Link
              href={`/techniques/${tech.slug}`}
              hrefLang="es"
              lang="es"
              className="px-2.5 py-1.5 min-h-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
              aria-label="Switch to Spanish guide"
            >
              <span>🌐</span>
              <span>ES</span>
            </Link>
            <Link
              href="/en#techniques"
              className="px-3 py-1.5 min-h-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold flex items-center whitespace-nowrap"
            >
              {t.allTechniquesLabel}
            </Link>
            <Link
              href="/?quick=60s"
              className="px-3.5 py-1.5 min-h-[40px] rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-bold text-xs flex items-center whitespace-nowrap shadow-md"
            >
              ⚡ {t.quickPracticeCta}
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section className="space-y-4">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
            <span className="text-3xl sm:text-4xl p-3 sm:p-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shrink-0">
              {tech.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs text-zinc-400 font-medium">{tech.family}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold uppercase font-mono">
                  {tech.badge}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">
                  {tech.difficulty} · {tech.recommendedBpm} BPM
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight">
                {tech.name}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
            {tech.summary}
          </p>
        </section>

        {/* Goal & Neurobiology */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2 h-full">
            <h2 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
              <span>🎯</span>
              <span>Clinical Goal</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">{tech.goal}</p>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2 h-full">
            <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-1.5">
              <span>🧠</span>
              <span>Neurobiological Rationale</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {tech.neurobiologicalBasis}
            </p>
          </div>
        </div>

        {/* Step-by-Step Protocol */}
        <section className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span>📋</span>
            <span>Step-by-Step Practice Protocol</span>
          </h2>
          <ol className="space-y-3">
            {tech.practicalSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-300">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* English Practice Phrases (Phase 3 Starter Bank) */}
        <section
          aria-labelledby="en-practice-phrases-heading"
          className="p-6 rounded-3xl bg-cyan-950/20 border border-cyan-500/30 space-y-4"
        >
          <div className="space-y-1">
            <h2
              id="en-practice-phrases-heading"
              className="text-base sm:text-lg font-bold text-cyan-200 flex items-center gap-2"
            >
              <span>🗣️</span>
              <span>English Practice Phrases ({tech.recommendedBpm} BPM)</span>
            </h2>
            <p className="text-xs text-zinc-400">
              Speak each hyphenated beat gently at your own pace — pausing is always welcome.
            </p>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
            {tech.practicePhrases.map((phrase, idx) => (
              <li
                key={idx}
                className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-sm font-medium text-emerald-200 h-full flex items-center justify-center text-center"
              >
                “{phrase}”
              </li>
            ))}
          </ul>
        </section>

        {/* CTA */}
        <section className="p-5 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950/60 to-cyan-950/60 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
              Ready to practice {tech.shortName}?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Launch the interactive metronome station or try a calm 60-second session.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/?view=practice"
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-zinc-950 font-black text-sm shadow-md whitespace-nowrap"
            >
              🚀 {t.openPracticeCta}
            </Link>
            <Link
              href={`/techniques/${tech.slug}`}
              className="px-4 py-3 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-xs whitespace-nowrap"
            >
              🎬 Watch Video Guide (ES)
            </Link>
          </div>
        </section>

        {/* Clinical YMYL Disclaimer */}
        <div
          role="note"
          aria-label="Clinical disclaimer"
          className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-xs text-zinc-400 leading-relaxed"
        >
          <strong className="text-amber-300">{t.ymylTitle}</strong> {t.ymylNotice}
        </div>

        <Footer showCommunityBanner={false} />
      </div>
    </main>
  );
}
