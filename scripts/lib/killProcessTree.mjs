/**
 * Cross-platform process-tree terminator for Node.js scripts that spawn CLI/MCP helpers.
 * Prevents orphaned child processes (e.g. `cmd.exe` -> `npx` -> `node` on Windows)
 * from keeping stdout/stderr pipes open and hanging in the background.
 */

import { spawnSync } from 'child_process';

/**
 * Safely closes stdio streams and terminates the entire process tree for `proc`.
 * @param {import('child_process').ChildProcess | null | undefined} proc
 * @param {{ platform?: string; execSyncFn?: typeof spawnSync; killFn?: typeof process.kill }} [options]
 * @returns {{ killed: boolean; method: 'noop' | 'taskkill' | 'posix-group' | 'direct-kill' }}
 */
export function killProcessTree(proc, options = {}) {
  if (!proc) return { killed: false, method: 'noop' };

  const platform = options.platform ?? process.platform;
  const execSyncFn = options.execSyncFn ?? spawnSync;
  const killFn = options.killFn ?? process.kill.bind(process);

  try {
    proc.stdin?.end();
  } catch {
    // Ignore already closed stdin
  }
  try {
    proc.stdout?.destroy();
    proc.stderr?.destroy();
  } catch {
    // Ignore already destroyed streams
  }

  const pid = proc.pid;
  if (typeof pid !== 'number' || pid <= 0) {
    return { killed: false, method: 'noop' };
  }

  if (platform === 'win32') {
    try {
      const res = execSyncFn('taskkill', ['/PID', String(pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      });
      if (!res || res.status === 0 || res.status === 128) {
        return { killed: true, method: 'taskkill' };
      }
    } catch {
      // Fallback below
    }
    try {
      proc.kill?.('SIGKILL');
      return { killed: true, method: 'direct-kill' };
    } catch {
      return { killed: false, method: 'direct-kill' };
    }
  }

  try {
    killFn(-pid, 'SIGKILL');
    return { killed: true, method: 'posix-group' };
  } catch {
    try {
      proc.kill?.('SIGKILL');
      return { killed: true, method: 'direct-kill' };
    } catch {
      return { killed: false, method: 'direct-kill' };
    }
  }
}

/**
 * Registers idempotent signal and exit handlers to clean up a spawned child tree.
 * Returns a detach function to remove handlers after normal shutdown.
 * @param {() => import('child_process').ChildProcess | null | undefined} getProc
 */
export function attachProcessCleanup(getProc) {
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    killProcessTree(getProc());
  };

  const onSigInt = () => {
    cleanup();
    process.exit(130);
  };
  const onSigTerm = () => {
    cleanup();
    process.exit(143);
  };

  process.once('exit', cleanup);
  process.once('SIGINT', onSigInt);
  process.once('SIGTERM', onSigTerm);

  return () => {
    process.removeListener('exit', cleanup);
    process.removeListener('SIGINT', onSigInt);
    process.removeListener('SIGTERM', onSigTerm);
  };
}
