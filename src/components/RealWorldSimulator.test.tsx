import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RealWorldSimulator } from './RealWorldSimulator';
import { loadLocalEmotionalCheckins } from '@/lib/emotionalCheckinService';

describe('RealWorldSimulator Component (P2 Exposición + ACT/CBT)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('registra tensión percibida previa 1–5 en local-first al iniciar práctica de exposición', () => {
    const onSelectPracticePhrase = vi.fn();
    const onClose = vi.fn();

    render(
      <RealWorldSimulator
        isOpen={true}
        onClose={onClose}
        onSelectPracticePhrase={onSelectPracticePhrase}
      />
    );

    const btn4 = screen.getByRole('button', { name: '4' });
    fireEvent.click(btn4);
    expect(btn4).toHaveAttribute('aria-pressed', 'true');

    const firstResponseBtn = screen.getAllByRole('button', { name: /Practicar →/i })[0];
    fireEvent.click(firstResponseBtn);

    const checkins = loadLocalEmotionalCheckins();
    expect(checkins.length).toBeGreaterThanOrEqual(1);
    expect(checkins[0].tensionLevel).toBe(4);
    expect(onSelectPracticePhrase).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});
