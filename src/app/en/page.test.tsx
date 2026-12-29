import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EnglishHomePage, { metadata } from './page';
import sitemap from '../sitemap';
import { ENGLISH_TECHNIQUES } from '@/lib/i18n';

describe('English Landing Page (/en) — Phase 1 i18n & SEO', () => {
  it('renderiza el encabezado en inglés, las 7 técnicas clínicas y enlaces de navegación', () => {
    render(<EnglishHomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Find the rhythm of your voice/i })
    ).toBeInTheDocument();

    for (const tech of ENGLISH_TECHNIQUES) {
      expect(screen.getByText(tech.name)).toBeInTheDocument();
    }

    const esLink = screen.getByRole('link', { name: /Cambiar a Español/i });
    expect(esLink).toHaveAttribute('href', '/');

    const quickLinks = screen.getAllByRole('link', { name: /Quick Practice \(60s\)/i });
    expect(quickLinks.length).toBeGreaterThanOrEqual(1);
    expect(quickLinks[0]).toHaveAttribute('href', '/?quick=60s');
  });

  it('cumple con contenedor maestro max-w-5xl, overflow-x-clip y cabecera flex-wrap (360px safe)', () => {
    const { container } = render(<EnglishHomePage />);
    const main = container.querySelector('main');
    expect(main?.className).toContain('overflow-x-clip');
    expect(container.innerHTML).toContain('max-w-5xl');
    expect(container.querySelector('header')?.className).toContain('flex-wrap');
  });

  it('expone metadatos hreflang y entrada /en en sitemap.ts', () => {
    expect(metadata.alternates?.canonical).toBe('https://cadensa-web.pages.dev/en');
    const langs = metadata.alternates?.languages as Record<string, string> | undefined;
    expect(langs?.es).toBe('https://cadensa-web.pages.dev/');
    expect(langs?.en).toBe('https://cadensa-web.pages.dev/en');
    expect(langs?.['x-default']).toBe('https://cadensa-web.pages.dev/');

    const entries = sitemap();
    const enEntry = entries.find((e) => e.url === 'https://cadensa-web.pages.dev/en');
    expect(enEntry).toBeDefined();
    expect(enEntry?.alternates?.languages?.en).toBe('https://cadensa-web.pages.dev/en');
  });
});
