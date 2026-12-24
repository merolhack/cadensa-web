import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { EmotionalCheckinModal } from './EmotionalCheckinModal';

describe('EmotionalCheckinModal Component - Unit Tests', () => {
  it('no debe renderizar si isOpen es false', () => {
    const { container } = render(
      <EmotionalCheckinModal isOpen={false} onClose={vi.fn()} onSave={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('permite elegir nivel de tensión 1–5, actualiza la defusión ACT/CBT y guarda el registro', async () => {
    const onSaveMock = vi.fn().mockResolvedValue(undefined);
    render(
      <EmotionalCheckinModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={onSaveMock}
        isAuthenticated={false}
      />
    );

    const btnLevel4 = screen.getByRole('button', { name: /4\s*Alta/i });
    fireEvent.click(btnLevel4);
    expect(btnLevel4).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/un pensamiento no es una orden ni un hecho/i)).toBeInTheDocument();

    const btnSituation = screen.getByRole('button', { name: /Llamada telefónica/i });
    fireEvent.click(btnSituation);

    const saveBtn = screen.getByRole('button', { name: /Guardar registro emocional/i });
    fireEvent.click(saveBtn);

    await waitFor(() =>
      expect(onSaveMock).toHaveBeenCalledWith({
        tensionLevel: 4,
        fearedSituation: 'Llamada telefónica',
      })
    );
  });

  it('muestra estado de privacidad Zero Trust y gráfica semanal', () => {
    render(
      <EmotionalCheckinModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={vi.fn()}
        isAuthenticated={true}
        history={[
          {
            id: '1',
            tensionLevel: 2,
            fearedSituation: 'Decir mi nombre',
            defusionPrompt: 'OK',
            techniqueId: 'sts',
            createdAt: new Date().toISOString(),
            synced: true,
          },
        ]}
      />
    );

    expect(screen.getByText(/sincronizado en tu cuenta \(RLS\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Tendencia Semanal de Tensión/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Decir mi nombre/i).length).toBeGreaterThanOrEqual(2);
  });
});
