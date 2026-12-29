import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EnglishTechniquePage, { generateMetadata, generateStaticParams } from './page';
import sitemap from '@/app/sitemap';
import { ENGLISH_TECHNIQUES } from '@/lib/i18n';

describe('English Technique Pages (/en/techniques/[slug]) — Phase 2 & 3', () => {
  it('genera parámetros estáticos para las 7 técnicas canónicas', () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(7);
    expect(params.map((p) => p.slug)).toEqual(ENGLISH_TECHNIQUES.map((t) => t.slug));
  });

  it('renderiza guía clínica en inglés, protocolo, frases de práctica y enlace ES', async () => {
    const element = await EnglishTechniquePage({
      params: Promise.resolve({ slug: 'easy-onset' }),
    });
    expect(element).not.toBeNull();
    render(element as React.ReactElement);

    expect(
      screen.getByRole('heading', { level: 1, name: /Easy Vocal Onset/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Clinical Goal/i)).toBeInTheDocument();
    expect(screen.getByText(/Neurobiological Rationale/i)).toBeInTheDocument();
    expect(screen.getByText(/Step-by-Step Practice Protocol/i)).toBeInTheDocument();
    expect(screen.getByText(/English Practice Phrases/i)).toBeInTheDocument();
    expect(screen.getByText(/Al-ways start with gen-tle air/i)).toBeInTheDocument();

    const esSwitch = screen.getByRole('link', { name: /Ver guía en Español/i });
    expect(esSwitch).toHaveAttribute('href', '/techniques/easy-onset');
  });

  it('expone metadatos hreflang y las 7 URLs /en/techniques/* en sitemap.ts', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: 'syllable-timed-speech' }),
    });
    expect(meta.alternates?.canonical).toBe(
      'https://cadensa-web.pages.dev/en/techniques/syllable-timed-speech'
    );
    const langs = meta.alternates?.languages as Record<string, string> | undefined;
    expect(langs?.es).toBe('https://cadensa-web.pages.dev/techniques/syllable-timed-speech');
    expect(langs?.en).toBe('https://cadensa-web.pages.dev/en/techniques/syllable-timed-speech');

    const entries = sitemap();
    for (const tech of ENGLISH_TECHNIQUES) {
      const enUrl = `https://cadensa-web.pages.dev/en/techniques/${tech.slug}`;
      const match = entries.find((e) => e.url === enUrl);
      expect(match, `Missing ${enUrl} in sitemap.ts`).toBeDefined();
      expect(match?.alternates?.languages?.en).toBe(enUrl);
    }
  });
});
