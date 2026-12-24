import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PhoneticExerciseSelector } from './PhoneticExerciseSelector';

describe('PhoneticExerciseSelector Component - Unit Tests', () => {
  it('permite seleccionar fonema, dialecto y nivel y aplicar frase a la práctica', () => {
    const onApplyMock = vi.fn();
    render(<PhoneticExerciseSelector onApplyExercises={onApplyMock} />);

    const clustersBtn = screen.getByRole('button', { name: /Sinfones Consonánticos/i });
    fireEvent.click(clustersBtn);
    expect(clustersBtn).toHaveAttribute('aria-pressed', 'true');

    const dialectBtn = screen.getByRole('button', { name: /Cono Sur/i });
    fireEvent.click(dialectBtn);
    expect(dialectBtn).toHaveAttribute('aria-pressed', 'true');

    const applyBtn = screen.getByRole('button', { name: /Aplicar frase a la práctica/i });
    fireEvent.click(applyBtn);

    expect(onApplyMock).toHaveBeenCalledTimes(1);
    const [exercises, bpm] = onApplyMock.mock.calls[0];
    expect(exercises).toHaveLength(1);
    expect(exercises[0].targetGroup).toBe('consonant_clusters');
    expect(exercises[0].dialectId).toBe('cono_sur');
    expect(bpm).toBe(72);
  });

  it('permite cargar la progresión graduada completa de 4 niveles', () => {
    const onApplyMock = vi.fn();
    render(<PhoneticExerciseSelector onApplyExercises={onApplyMock} />);

    const progBtn = screen.getByRole('button', { name: /Cargar progresión \(4 niveles\)/i });
    fireEvent.click(progBtn);

    expect(onApplyMock).toHaveBeenCalledTimes(1);
    const [exercises] = onApplyMock.mock.calls[0];
    expect(exercises).toHaveLength(4);
    expect(exercises.map((e: { level: string }) => e.level)).toEqual([
      'isolated',
      'bisyllables',
      'sentences',
      'prose',
    ]);
  });
});
