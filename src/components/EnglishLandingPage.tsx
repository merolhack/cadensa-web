'use client';

import React from 'react';
import Link from 'next/link';
import { ENGLISH_TECHNIQUES, getMessages } from '@/lib/i18n';
import { Footer } from './Footer';

export function EnglishLandingPage() {
  const t = getMessages('en');

  return (
    <main className="min-h-screen w-full overflow-x-clip flex flex-col items-center justify-between p-3 sm:p-6 bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500 selection:text-zinc-950">
      <div className="w-full max-w-5xl mx-auto space-y-8">
        {/* Top Navigation Bar (Android 360px safe) */}
        <header className="w-full flex flex-wrap items-center justify-between gap-2 py-2 sm:py-3 border-b border-zinc-900">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/en"
              className="text-2xl sm:text-3xl font-black bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent tracking-tight"
            >
              Cadensa
            </Link>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono">
              EN Beta
            </span>
          </div>

          <nav
            aria-label="English primary navigation"
            className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 min-w-0 max-w-full"
          >
            <Link
              href="/"
              hrefLang="es"
              className="px-2.5 py-1.5 min-h-[40px] rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
              aria-label="Cambiar a Español"
            >
              <span>🌐</span>
              <span>ES</span>
            </Link>
            <Link
              href="/?quick=60s"
              className="px-3.5 py-1.5 min-h-[40px] rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-black text-xs flex items-center gap-1.5 whitespace-nowrap shadow-md"
            >
              <span>⚡</span>
              <span>{t.quickPracticeCta}</span>
            </Link>
          </nav>
        </header>

        {/* Hero Section */}
        <section className="text-center space-y-4 py-2 sm:py-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Free Speech Fluency Gym · PWA · Zero Trust Privacy</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-zinc-100 tracking-tight leading-tight">
            {t.brandTagline}{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Ease speech blocks at your own pace
            </span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-300 max-w-2xl mx-auto leading-relaxed">
            Cadensa brings together 7 evidence-based speech therapy techniques for stuttering —
            including Syllable-Timed Speech (STS), Easy Onset, Van Riper modification, and Box
            Breathing — inside a calm, non-punitive web app that works offline.
          </p>

          <p className="text-xs text-amber-300/90 max-w-xl mx-auto">
            {t.nonPunitiveReminder}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 w-full">
            <Link
              href="/?quick=60s"
              className="min-h-[48px] max-w-full px-5 sm:px-7 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-zinc-950 font-black text-sm sm:text-base shadow-[0_5px_0_rgb(6,95,70)] active:shadow-none active:translate-y-1 transition-all flex items-center justify-center gap-2 text-center"
            >
              <span>⚡</span>
              <span>{t.quickPracticeCta}</span>
            </Link>
            <Link
              href="/?view=practice"
              className="min-h-[48px] max-w-full px-5 sm:px-7 py-3.5 rounded-2xl bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/40 text-emerald-300 font-extrabold text-sm sm:text-base transition-all flex items-center justify-center gap-2 text-center"
            >
              <span>🎯</span>
              <span>{t.startPracticeCta}</span>
            </Link>
          </div>
        </section>

        {/* Core Pillars */}
        <section
          aria-label="Why Cadensa"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch"
        >
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 h-full flex flex-col justify-between space-y-2">
            <div className="space-y-1.5">
              <span className="text-2xl">🔒</span>
              <h2 className="text-sm font-bold text-emerald-300">Zero Trust Audio Privacy</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Practice audio stays strictly in your browser memory. Nothing is uploaded, stored,
                or sent to external servers.
              </p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 h-full flex flex-col justify-between space-y-2">
            <div className="space-y-1.5">
              <span className="text-2xl">📶</span>
              <h2 className="text-sm font-bold text-cyan-300">Offline-First PWA</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Install Cadensa on iOS or Android directly from your browser with no app store
                required. Works offline with precached assets.
              </p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-zinc-900/70 border border-zinc-800 h-full flex flex-col justify-between space-y-2">
            <div className="space-y-1.5">
              <span className="text-2xl">💚</span>
              <h2 className="text-sm font-bold text-teal-300">Calm, Non-Punitive Practice</h2>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Built around gentle pacing, streak protection, and ACT/CBT self-compassion — no
                penalties for blocks or pauses.
              </p>
            </div>
          </div>
        </section>

        {/* Notice about Video Audio Language */}
        <div
          role="note"
          className="p-3.5 rounded-2xl bg-cyan-950/25 border border-cyan-500/30 text-xs text-cyan-200 leading-relaxed"
        >
          <strong>Language note:</strong> This English gateway introduces Cadensa and all 7
          techniques so English speakers can start practicing immediately. Video demonstrations and
          interactive practice phrases are currently voiced in Spanish while full English audio and
          phrases are prepared.
        </div>

        {/* 7 Speech Therapy Techniques Grid (Equal Height Cards) */}
        <section id="techniques" className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-zinc-100">
              7 Evidence-Based Fluency Techniques
            </h2>
            <p className="text-xs text-zinc-400">
              Explore each method and launch the interactive metronome station right away.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {ENGLISH_TECHNIQUES.map((tech) => (
              <article
                key={tech.id}
                className="p-5 rounded-3xl bg-zinc-900/60 border border-zinc-800/80 hover:border-emerald-500/40 transition-all flex flex-col justify-between h-full"
              >
                <div className="flex-1 flex flex-col space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-3xl p-2.5 rounded-2xl bg-zinc-950 border border-zinc-800">
                      {tech.icon}
                    </span>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold uppercase tracking-wider">
                        {tech.badge}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-medium">
                        {tech.difficulty} · {tech.recommendedBpm} BPM
                      </span>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-zinc-500 font-semibold block">
                      {tech.family}
                    </span>
                    <h3 className="text-base font-bold text-zinc-100 leading-snug">
                      {tech.name}
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed">{tech.summary}</p>
                  <p className="text-[11px] text-zinc-400">
                    <strong className="text-emerald-400">Goal: </strong>
                    {tech.goal}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-800/80 w-full flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/en/techniques/${tech.slug}`}
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-zinc-100 text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <span>📖</span>
                    <span>Full Guide</span>
                  </Link>
                  <Link
                    href="/?view=practice"
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap"
                  >
                    <span>Practice</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 text-xs text-zinc-400 leading-relaxed">
          <strong className="text-amber-300">Clinical note:</strong> Cadensa is a complementary
          self-practice tool for speech rhythm and motor relaxation. It does not replace evaluation
          or therapy with a licensed speech-language pathologist (SLP).
        </div>
      </div>

      <Footer showCommunityBanner={false} />
    </main>
  );
}
