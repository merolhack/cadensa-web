import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TelehealthRoom } from './TelehealthRoom';

describe('TelehealthRoom Component', () => {
  it('debe renderizar el título de telesalud y el selector de roles', () => {
    render(<TelehealthRoom />);

    expect(screen.getByText(/Sala Clínica de Telepráctica Sincronizada/i)).toBeInTheDocument();
    expect(screen.getByText(/👨‍⚕️ Fonoaudiólogo/i)).toBeInTheDocument();
    expect(screen.getByText(/🗣️ Paciente/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Conectar P2P/i })).toBeInTheDocument();
  });

  it('debe conectar la sesión P2P y permitir emitir pulsos en rol de fonoaudiólogo', () => {
    render(<TelehealthRoom />);

    const connectBtn = screen.getByRole('button', { name: /Conectar P2P/i });
    fireEvent.click(connectBtn);

    expect(screen.getByText(/Desconectar/i)).toBeInTheDocument();
    expect(screen.getByText(/Panel de Control del Fonoaudiólogo/i)).toBeInTheDocument();

    const triggerBtn = screen.getByRole('button', { name: /Emitir Pulso de Ajuste/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByText(/Pulso transmitido a paciente/i)).toBeInTheDocument();
  });

  it('muestra aviso empático y permite regenerar señalización SDP en 1 clic conservando BPM y técnica', () => {
    render(
      <TelehealthRoom
        initialConnectionState="reconnecting"
        initialTechniqueId="easy_onset"
      />
    );

    expect(screen.getByRole('status')).toHaveTextContent(/Conexión P2P interrumpida/i);
    expect(screen.getByRole('status')).toHaveTextContent(/80 BPM/i);
    expect(screen.getByRole('status')).toHaveTextContent(/easy_onset/i);

    fireEvent.click(screen.getByRole('button', { name: /Reintentar señalización/i }));

    expect(screen.getByText(/Señalización SDP regenerada/i)).toBeInTheDocument();
    expect(screen.getByText(/Desconectar/i)).toBeInTheDocument();
  });

  it('maneja estado failed con aviso empático y preserva técnica y BPM en reconexión iceRestart sin TURN pago', () => {
    render(
      <TelehealthRoom
        initialConnectionState="failed"
        initialTechniqueId="pull_out"
      />
    );

    const notice = screen.getByRole('status');
    expect(notice).toHaveTextContent(/Conexión P2P interrumpida \(failed\)/i);
    expect(notice).toHaveTextContent(/pull_out/i);
    expect(notice).toHaveTextContent(/sin coste/i);

    fireEvent.click(screen.getByRole('button', { name: /Reintentar señalización/i }));
    expect(screen.getByText(/iceRestart, 80 BPM, técnica: pull_out/i)).toBeInTheDocument();
  });
});

