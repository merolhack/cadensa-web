import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  CANONICAL_TECHNIQUE_SLUGS,
  getTechniqueBySlug,
  TECHNIQUE_FAMILIES,
} from '@/lib/clinicalTechniques';
import { TechniqueFeedbackButton } from '@/components/TechniqueFeedbackButton';
import { TrackedTechniqueVideo } from '@/components/TrackedTechniqueVideo';
import { Footer } from '@/components/Footer';
import { Disclosure } from '@/components/ui';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return Object.values(CANONICAL_TECHNIQUE_SLUGS).map((slug) => ({ slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const technique = getTechniqueBySlug(slug);

  if (!technique) {
    return { title: 'Técnica no encontrada — Cadensa' };
  }

  const canonicalUrl = `https://cadensa-web.pages.dev/techniques/${slug}`;

  return {
    title: `${technique.name} — Guía Fonoaudiológica y Práctica | Cadensa`,
    description: `${technique.summary} Base neurobiológica, protocolo clínico paso a paso y video demostrativo en alta definición.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${technique.name} — Cadensa`,
      description: technique.clinicalObjective,
      url: canonicalUrl,
      images: technique.thumbnailUrl ? [{ url: technique.thumbnailUrl }] : undefined,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${technique.name} — Cadensa`,
      description: technique.summary,
      images: technique.thumbnailUrl ? [technique.thumbnailUrl] : undefined,
    },
  };
}

export default async function TechniquePage({ params }: PageProps) {
  const { slug } = await params;
  const technique = getTechniqueBySlug(slug);

  if (!technique) {
    notFound();
    return null;
  }

  const family = TECHNIQUE_FAMILIES.find((f) => f.id === technique.familyId);
  const canonicalUrl = `https://cadensa-web.pages.dev/techniques/${slug}`;

  // Structured Data (JSON-LD) para SEO Clínico y Rich Snippets de Video
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': canonicalUrl,
        url: canonicalUrl,
        name: `${technique.name} — Guía Fonoaudiológica`,
        description: technique.summary,
        medicalAudience: {
          '@type': 'MedicalAudience',
          audienceType: 'Pacientes con disfemia y fonoaudiólogos',
        },
        aspect: ['Treatment', 'Overview', 'Training'],
      },
      ...(technique.videoUrl
        ? [
            {
              '@type': 'VideoObject',
              name: `Demostración Clínica: ${technique.name}`,
              description: technique.clinicalObjective,
              thumbnailUrl: [
                `https://cadensa-web.pages.dev${technique.thumbnailUrl || '/media/techniques/syllable-timed-speech_portada.webp'}`,
              ],
              uploadDate: '2026-11-03T12:00:00Z',
              contentUrl: `https://cadensa-web.pages.dev${technique.videoUrl}`,
              embedUrl: canonicalUrl,
            },
          ]
        : []),
      ...(technique.tutorialVideoUrl
        ? [
            {
              '@type': 'VideoObject',
              name: `Tutorial para Principiantes: ${technique.name}`,
              description:
                technique.tutorialSummary ??
                `Guía paso a paso de ${technique.tutorialDurationLabel ?? '46.40 s'} para principiantes sobre cómo practicar ${technique.name}.`,
              thumbnailUrl: [
                `https://cadensa-web.pages.dev${technique.tutorialThumbnailUrl || '/media/techniques/easy-onset_tutorial_portada.webp'}`,
              ],
              uploadDate: '2026-12-27T12:00:00Z',
              duration: technique.tutorialDurationIso ?? 'PT47S',
              contentUrl: `https://cadensa-web.pages.dev${technique.tutorialVideoUrl}`,
              embedUrl: `${canonicalUrl}#tutorial-principiantes`,
            },
          ]
        : []),
    ],
  };

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-zinc-950 text-zinc-100 font-sans p-4 sm:p-8 flex flex-col items-center">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="w-full max-w-5xl space-y-8">
        {/* Encabezado y Navegación Superior */}
        <header className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 border-b border-zinc-900 pb-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
            >
              Cadensa
            </Link>
            <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono font-semibold">
              Guía Fonoaudiológica Oficial
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-2 max-w-full">
            <Link
              href="/#catalogo"
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-semibold transition-all"
            >
              📚 Ver las 7 Técnicas
            </Link>
            <Link
              href="/?view=practice"
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-bold text-xs transition-all shadow-md"
            >
              ⚡ Iniciar Práctica Guiada
            </Link>
          </nav>
        </header>

        {/* Hero de la Técnica */}
        <section className="space-y-4">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
            <span className="text-3xl sm:text-4xl p-3 sm:p-3.5 rounded-2xl bg-zinc-900/90 border border-zinc-800 shadow-inner shrink-0">
              {technique.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs text-zinc-400 font-medium">{family?.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold uppercase font-mono">
                  {technique.badge}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">
                  Nivel: {technique.difficulty}
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-zinc-50 tracking-tight">
                {technique.name}
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-3xl">
            {technique.summary}
          </p>

          {/* Reproductor de Video HD Incrustado para Googlebot y Pacientes */}
          {technique.videoUrl && (
            <div className="space-y-2 pt-2">
              {technique.tutorialVideoUrl && (
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="text-xs font-bold text-emerald-300">
                    🎬 Demostración rápida ({technique.videoDurationLabel ?? '9.36 s'})
                  </span>
                  <span className="text-xs text-zinc-400">
                    Muestra corta para repasar la técnica antes de practicar.
                  </span>
                </div>
              )}
              <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-zinc-800 shadow-[0_0_40px_rgba(16,185,129,0.15)] bg-zinc-900">
                <TrackedTechniqueVideo
                  techniqueId={technique.id}
                  techniqueName={technique.name}
                  variant="demo"
                  src={technique.videoUrl}
                  poster={technique.thumbnailUrl}
                  className="w-full h-full object-cover"
                  title={`Demostración clínica de ${technique.name}`}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400 px-1">
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <span>🎬</span>
                  <span>Avatar IA Fonoaudiológico 1080p con Biofeedback en Tiempo Real</span>
                </span>
                <span className="font-mono text-[11px] text-zinc-500">Audio Neuronal GCP TTS</span>
              </div>
            </div>
          )}

          {/* Bloque Dedicado de Tutorial para Principiantes (cuando está disponible) */}
          {technique.tutorialVideoUrl && (
            <section
              id="tutorial-principiantes"
              aria-labelledby="tutorial-principiantes-heading"
              className="mt-4 p-4 sm:p-6 rounded-3xl bg-cyan-950/20 border border-cyan-500/30 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider">
                  🎓 Tutorial paso a paso · Principiantes
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-700 font-mono">
                  {technique.tutorialDurationLabel ?? '46.56 s'}
                </span>
              </div>

              <h2
                id="tutorial-principiantes-heading"
                className="text-lg sm:text-xl font-bold text-zinc-50"
              >
                Tutorial para principiantes ({technique.tutorialDurationLabel ?? '46.56 s'})
              </h2>

              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {technique.tutorialSummary ??
                  `¿Es tu primera vez con esta técnica? Aprende paso a paso en ${technique.tutorialDurationLabel ?? '46.40 s'}: qué es, contraste práctico, cuatro pasos con tiempos visibles y repeticiones para imitar sin prisa ni castigos.`}
              </p>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-cyan-500/30 bg-zinc-900 shadow-[0_0_30px_rgba(6,182,212,0.12)]">
                <TrackedTechniqueVideo
                  techniqueId={technique.id}
                  techniqueName={technique.name}
                  variant="tutorial"
                  src={technique.tutorialVideoUrl}
                  poster={technique.tutorialThumbnailUrl}
                  className="w-full h-full object-cover"
                  title={`Tutorial para principiantes de ${technique.name}`}
                />
              </div>
            </section>
          )}
        </section>

        {/* Desglose Clínico: Objetivo y Neurobiología */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
            <h2 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
              <span>🎯</span>
              <span>Objetivo Clínico Fonoaudiológico</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {technique.clinicalObjective}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 space-y-2">
            <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-1.5">
              <span>🧠</span>
              <span>Fundamento Neurobiológico</span>
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {technique.neurobiologicalBasis}
            </p>
          </div>
        </div>

        {/* Protocolo Paso a Paso */}
        <section className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
            <span>📋</span>
            <span>Protocolo de Ejecución Paso a Paso</span>
          </h2>
          <ol className="space-y-3">
            {technique.practicalSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-300">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Preguntas Frecuentes Fonoaudiológicas */}
        {technique.faqItems && technique.faqItems.length > 0 && (
          <section className="p-6 rounded-3xl bg-zinc-900/40 border border-zinc-800 space-y-4">
            <h2 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center gap-2">
              <span>❓</span>
              <span>Preguntas Frecuentes sobre {technique.shortName}</span>
            </h2>
            <div className="space-y-2">
              {technique.faqItems.map((faq) => (
                <Disclosure
                  key={faq.id}
                  summary={faq.question}
                  badge={faq.badge}
                  icon="❓"
                  className="bg-zinc-900/60 border-zinc-800/80"
                >
                  <p className="text-xs text-zinc-400 leading-relaxed pt-1">{faq.answer}</p>
                </Disclosure>
              ))}
            </div>
          </section>
        )}

        {/* Llamado a la Acción (CTA) */}
        <section className="p-5 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950/60 to-cyan-950/60 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
              ¿Listo para entrenar {technique.shortName}?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Prueba la técnica con el metrónomo interactivo y nuestro catálogo adaptado por dialecto.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/?view=practice"
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-zinc-950 font-black text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all"
            >
              🚀 Comenzar Práctica Guiada
            </Link>
          </div>
        </section>

        {/* Feedback Comunitario */}
        <div className="flex justify-center pt-2">
          <TechniqueFeedbackButton techniqueId={technique.id} techniqueName={technique.name} />
        </div>

        {/* Footer Universal */}
        <Footer />
      </div>
    </main>
  );
}
