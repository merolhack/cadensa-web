import { describe, it, expect, vi } from 'vitest';
import { killProcessTree } from '../../scripts/lib/killProcessTree.mjs';

function makeMockProc(pid?: number) {
  return {
    pid,
    stdin: { end: vi.fn() },
    stdout: { destroy: vi.fn() },
    stderr: { destroy: vi.fn() },
    kill: vi.fn(),
  } as unknown as import('node:child_process').ChildProcess;
}

describe('killProcessTree helper (zero orphan background processes)', () => {
  it('en Windows ejecuta taskkill /PID <pid> /T /F y cierra los streams stdio', () => {
    const proc = makeMockProc(4321);
    const execSyncFn = vi.fn().mockReturnValue({ status: 0 });

    const res = killProcessTree(proc, {
      platform: 'win32',
      execSyncFn: execSyncFn as unknown as typeof import('node:child_process').spawnSync,
    });

    expect(res).toEqual({ killed: true, method: 'taskkill' });
    expect(proc.stdin?.end).toHaveBeenCalledTimes(1);
    expect(proc.stdout?.destroy).toHaveBeenCalledTimes(1);
    expect(proc.stderr?.destroy).toHaveBeenCalledTimes(1);
    expect(execSyncFn).toHaveBeenCalledWith(
      'taskkill',
      ['/PID', '4321', '/T', '/F'],
      expect.objectContaining({ windowsHide: true, stdio: 'ignore' })
    );
  });

  it('en POSIX/WSL termina el grupo de procesos (-pid) con SIGKILL', () => {
    const proc = makeMockProc(9876);
    const killFn = vi.fn();

    const res = killProcessTree(proc, {
      platform: 'linux',
      killFn: killFn as unknown as typeof process.kill,
    });

    expect(res).toEqual({ killed: true, method: 'posix-group' });
    expect(killFn).toHaveBeenCalledWith(-9876, 'SIGKILL');
  });

  it('hace fallback a proc.kill(SIGKILL) si el kill de grupo POSIX falla', () => {
    const proc = makeMockProc(5555);
    const killFn = vi.fn().mockImplementation(() => {
      throw new Error('ESRCH');
    });

    const res = killProcessTree(proc, {
      platform: 'linux',
      killFn: killFn as unknown as typeof process.kill,
    });

    expect(res).toEqual({ killed: true, method: 'direct-kill' });
    expect(proc.kill).toHaveBeenCalledWith('SIGKILL');
  });

  it('retorna noop de forma segura cuando proc es null o no tiene PID válido', () => {
    expect(killProcessTree(null)).toEqual({ killed: false, method: 'noop' });
    expect(killProcessTree(makeMockProc(undefined))).toEqual({ killed: false, method: 'noop' });
  });
});
