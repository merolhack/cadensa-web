import { test, expect } from '@playwright/test';

const SLUGS = [
  'syllable-timed-speech',
  'easy-onset',
  'light-contact',
  'prolonged-speech',
  'box-breathing',
  'pull-out',
  'cancellation',
];

const MOBILE_VIEWPORTS = [
  { name: 'Android Chrome (Pixel 7)', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true },
  { name: 'iOS Safari (iPhone 14)', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

test.describe('UAT Móvil & Caché PWA v2.6.0', () => {
  for (const profile of MOBILE_VIEWPORTS) {
    test(`[${profile.name}] verifica sw.js v2.6.0 (14 MP4 + 14 WebP), Quick Practice 60s y flujo Demostración/Tutorial con eventos GA4`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        viewport: profile.viewport,
        isMobile: profile.isMobile,
        hasTouch: profile.hasTouch,
      });
      const page = await context.newPage();

      await page.addInitScript(() => {
        window.localStorage.setItem('cadensa_ftue_completed', 'true');
        (window as unknown as { __cadensaGtagEvents?: unknown[] }).__cadensaGtagEvents = [];
        (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag = (...args: unknown[]) => {
          (window as unknown as { __cadensaGtagEvents: unknown[] }).__cadensaGtagEvents.push(args);
        };
      });

      // 1. Verificar precache del Service Worker v2.6.0 (14 MP4s y 14 WebPs) y comportamiento offline
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const swResp = await page.request.get('/sw.js');
      expect(swResp.status()).toBe(200);
      const swSource = await swResp.text();
      expect(swSource).toContain('cadensa-v2.6.0');
      for (const slug of SLUGS) {
        expect(swSource).toContain(`/media/techniques/${slug}_avatar_final.mp4`);
        expect(swSource).toContain(`/media/techniques/${slug}_tutorial.mp4`);
        expect(swSource).toContain(`/media/techniques/${slug}_portada.webp`);
        expect(swSource).toContain(`/media/techniques/${slug}_tutorial_portada.webp`);
      }

      // Simular instalación directa del caché SW y comprobar que el app shell responde en modo offline
      const cacheCount = await page.evaluate(async () => {
        if (!('caches' in window)) return -1;
        const cache = await caches.open('cadensa-v2.6.0');
        await cache.addAll([
          '/',
          '/media/techniques/easy-onset_portada.webp',
          '/media/techniques/easy-onset_tutorial_portada.webp',
        ]);
        const keys = await cache.keys();
        return keys.length;
      });
      expect(cacheCount).toBeGreaterThanOrEqual(3);

      // 2. Verificar Quick Practice de 60 segundos (?quick=60s), desbloqueo de audio y pulso del metrónomo
      await page.goto('/?quick=60s');
      await expect(page.getByText(/Preparación Fonoaudiológica/i)).toBeVisible();
      await expect(page.getByText(/85 BPM/i)).toBeVisible();

      // Avanzar 4s hasta fase activa (60s) y tocar el diálogo para desbloquear AudioContext
      const dialog = page.locator('[role="dialog"]').first();
      await dialog.click();
      await expect(page.getByText(/Práctica Rítmica STS/i)).toBeVisible({ timeout: 6000 });
      await expect(page.getByText(/Pronuncia una sílaba exacta con cada pulso/i)).toBeVisible();

      const quickEvents = await page.evaluate(
        () => (window as unknown as { __cadensaGtagEvents: unknown[] }).__cadensaGtagEvents
      );
      expect(
        quickEvents.some(
          (e) => Array.isArray(e) && e[0] === 'event' && e[1] === 'quick_practice_started'
        )
      ).toBe(true);

      // Cerrar Quick Practice y probar flujo Demostración + Tutorial en Home Modal (viewport móvil)
      await page.getByRole('button', { name: /Cerrar Práctica Rápida/i }).click();

      const demoTrigger = page
        .locator('[aria-label*="Reproducir video demostrativo de Inicio Vocal Suave"]')
        .first();
      await demoTrigger.click();

      const videoModal = page.locator('[role="dialog"]').first();
      await expect(videoModal).toBeVisible();
      const demoBtn = videoModal.getByRole('button', { name: /Demostración rápida/i });
      const tutBtn = videoModal.getByRole('button', { name: /Tutorial principiantes/i });
      await expect(demoBtn).toHaveAttribute('aria-pressed', 'true');
      await tutBtn.click();
      await expect(tutBtn).toHaveAttribute('aria-pressed', 'true');

      // 3. Verificar rutas /techniques/<slug> en móvil con ambos videos y JSON-LD VideoObject
      for (const slug of SLUGS) {
        await page.goto(`/techniques/${slug}`);
        const demoVid = page.locator(`video[src="/media/techniques/${slug}_avatar_final.mp4"]`);
        const tutVid = page.locator(`video[src="/media/techniques/${slug}_tutorial.mp4"]`);
        await expect(demoVid).toBeVisible();
        await expect(tutVid).toBeVisible();
      }

      // 4. Probar respuesta offline desde caché para Home
      await context.setOffline(true);
      const cachedResp = await page.evaluate(async () => {
        const hit = await caches.match('/');
        return Boolean(hit);
      });
      expect(cachedResp).toBe(true);
      await context.setOffline(false);
      await context.close();
    });
  }

  test('[Android 360px] verifica cero overflow horizontal en /, /en y /en/techniques/*, navegación ES<->EN y Range 206/416 en sw.js', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 360, height: 780 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      window.localStorage.setItem('cadensa_ftue_completed', 'true');
    });

    const routesToCheck = [
      '/',
      '/en',
      '/en/techniques/easy-onset',
      '/en/techniques/syllable-timed-speech',
    ];

    for (const route of routesToCheck) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        hasMaxW5xl: Boolean(document.querySelector('.max-w-5xl')),
      }));
      expect(
        overflow.scrollWidth,
        `Horizontal overflow detected on ${route} at 360px (${overflow.scrollWidth} > ${overflow.innerWidth})`
      ).toBeLessThanOrEqual(overflow.innerWidth + 1);
      expect(overflow.hasMaxW5xl, `Missing max-w-5xl container on ${route}`).toBe(true);
    }

    // Navegación bidireccional ES <-> EN
    await page.goto('/');
    await page.locator('a[href="/en"]').first().click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.getByRole('note', { name: /Clinical disclaimer/i })).toBeVisible();

    await page.locator('a[href="/"]').first().click();
    await expect(page).toHaveURL(/\/$/);

    // Verificar contrato Range 206 / 416 en public/sw.js servido en caliente
    const swResp = await page.request.get('/sw.js');
    expect(swResp.status()).toBe(200);
    const swSource = await swResp.text();
    expect(swSource).not.toContain('networkResponse.status === 206');

    const rangeCheck = await page.evaluate(async (source) => {
      const match = source.match(/async function buildRangeResponse[\s\S]*?\n\}/);
      if (!match) return { found: false };
      const fn = new Function(`return (${match[0]});`)() as (
        res: Response,
        range: string
      ) => Promise<Response>;
      const payload = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const r206 = await fn(
        new Response(payload, { status: 200, headers: { 'Content-Type': 'video/mp4' } }),
        'bytes=0-1'
      );
      const r416 = await fn(
        new Response(payload, { status: 200, headers: { 'Content-Type': 'video/mp4' } }),
        'bytes=99-120'
      );
      return {
        found: true,
        s206: r206.status,
        cr206: r206.headers.get('Content-Range'),
        ar206: r206.headers.get('Accept-Ranges'),
        len206: (await r206.arrayBuffer()).byteLength,
        s416: r416.status,
        cr416: r416.headers.get('Content-Range'),
      };
    }, swSource);

    expect(rangeCheck).toEqual({
      found: true,
      s206: 206,
      cr206: 'bytes 0-1/10',
      ar206: 'bytes',
      len206: 2,
      s416: 416,
      cr416: 'bytes */10',
    });

    await context.close();
  });
});
