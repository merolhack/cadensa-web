import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickStartExercise } from './QuickStartExercise';

describe('QuickStartExercise Component - Unit Tests', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const advanceToActivePhase = () => {
    for (let i = 0; i < 4; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
  };

  it('no debe renderizar nada si isOpen es false', () => {
    const { container } = render(
      <QuickStartExercise
        isOpen={false}
        onClose={vi.fn()}
        onComplete={vi.fn()}
        onGoToFullPractice={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('debe renderizar el modal en fase de preparación cuando isOpen es true', () => {
    const onCloseMock = vi.fn();
    render(
      <QuickStartExercise
        isOpen={true}
        onClose={onCloseMock}
        onComplete={vi.fn()}
        onGoToFullPractice={vi.fn()}
      />
    );

    expect(screen.getByText(/Preparación Fonoaudiológica/i)).toBeInTheDocument();
    expect(screen.getByText(/Inhala profundamente/i)).toBeInTheDocument();

    const closeBtn = screen.getByLabelText(/Cerrar Práctica Rápida/i);
    fireEvent.click(closeBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('debe transicionar a fase activa de entrenamiento después de que termine la cuenta regresiva de 3s', () => {
    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={vi.fn()}
        onGoToFullPractice={vi.fn()}
      />
    );

    advanceToActivePhase();

    expect(screen.getByText(/Terminar sesión/i)).toBeInTheDocument();
    expect(screen.getByText(/Pronuncia una sílaba exacta con cada pulso/i)).toBeInTheDocument();
  });

  it('debe permitir terminar la sesión anticipadamente, llamar onComplete y mostrar resumen de XP', () => {
    const onCompleteMock = vi.fn();
    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={onCompleteMock}
        onGoToFullPractice={vi.fn()}
      />
    );

    advanceToActivePhase();

    const finishBtn = screen.getByText(/Terminar sesión/i);
    fireEvent.click(finishBtn);

    expect(onCompleteMock).toHaveBeenCalledWith(25, expect.any(Number));
    expect(screen.getByText(/¡Excelente sesión!/i)).toBeInTheDocument();
    expect(screen.getByText(/\+25 XP Ganados/i)).toBeInTheDocument();
  });

  it('debe permitir navegar a la práctica completa desde la fase finalizada', () => {
    const onGoToFullPracticeMock = vi.fn();
    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={vi.fn()}
        onGoToFullPractice={onGoToFullPracticeMock}
      />
    );

    advanceToActivePhase();

    const finishBtn = screen.getByText(/Terminar sesión/i);
    fireEvent.click(finishBtn);

    const fullPracticeBtn = screen.getByText(/Seguir a Práctica Completa/i);
    fireEvent.click(fullPracticeBtn);

    expect(onGoToFullPracticeMock).toHaveBeenCalledTimes(1);
  });

  it('debe incluir toggle háptico accesible y mensaje no punitivo en fase activa', () => {
    const onToggleHapticMock = vi.fn();
    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={vi.fn()}
        hapticEnabled={true}
        onToggleHaptic={onToggleHapticMock}
      />
    );

    advanceToActivePhase();

    expect(screen.getByText(/Sin penalizaciones por pausas ni bloqueos/i)).toBeInTheDocument();
    const hapticBtn = screen.getByRole('button', { name: /Háptico Activo/i });
    expect(hapticBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(hapticBtn);
    expect(onToggleHapticMock).toHaveBeenCalledWith(false);
  });

  it('debe completar los 60 segundos completos y despachar quick_practice_started y quick_practice_completed a gtag', () => {
    const gtagMock = vi.fn();
    (window as Window & { gtag?: (...args: unknown[]) => void }).gtag = gtagMock;
    const onCompleteMock = vi.fn();

    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={onCompleteMock}
      />
    );

    for (let i = 0; i < 64; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }

    expect(onCompleteMock).toHaveBeenCalledWith(25, 60);
    expect(screen.getByText(/¡Excelente sesión!/i)).toBeInTheDocument();
    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'quick_practice_started',
      expect.objectContaining({ source: 'quick_modal', durationSec: 60 })
    );
    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'quick_practice_completed',
      expect.objectContaining({ durationSec: 60, earnedXp: 25 })
    );

    delete (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  });

  it('debe registrar la duración real al terminar anticipadamente con Terminar sesión después de 10s', () => {
    const gtagMock = vi.fn();
    (window as Window & { gtag?: (...args: unknown[]) => void }).gtag = gtagMock;

    render(
      <QuickStartExercise
        isOpen={true}
        onClose={vi.fn()}
        onComplete={vi.fn()}
      />
    );

    for (let i = 0; i < 13; i++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }

    fireEvent.click(screen.getByText(/Terminar sesión/i));

    expect(gtagMock).toHaveBeenCalledWith(
      'event',
      'quick_practice_completed',
      expect.objectContaining({ durationSec: 10, earnedXp: 25 })
    );

    delete (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  });
});
