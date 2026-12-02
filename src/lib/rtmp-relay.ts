import { spawn, type ChildProcess } from 'child_process';

interface RelayEntry {
  proc: ChildProcess;
  startedAt: number;
}

const globalForRelay = globalThis as unknown as {
  __rtmpRelays?: Map<string, RelayEntry>;
};

function getRelayMap(): Map<string, RelayEntry> {
  if (!globalForRelay.__rtmpRelays) {
    globalForRelay.__rtmpRelays = new Map();
  }
  return globalForRelay.__rtmpRelays;
}

export function isRtmpRelayActive(key: string): boolean {
  const entry = getRelayMap().get(key);
  return Boolean(entry && !entry.proc.killed && entry.proc.exitCode === null);
}

export function stopRtmpRelay(key: string): void {
  const relays = getRelayMap();
  const entry = relays.get(key);
  if (!entry) return;
  relays.delete(key);
  try {
    if (entry.proc.stdin && !entry.proc.stdin.destroyed) {
      entry.proc.stdin.end();
    }
  } catch {
    // ignore
  }
  try {
    if (!entry.proc.killed && entry.proc.exitCode === null) {
      entry.proc.kill('SIGTERM');
    }
  } catch {
    // ignore
  }
}

export function startRtmpRelay(key: string, rtmpTargetUrl: string): void {
  stopRtmpRelay(key);

  const proc = spawn(
    'ffmpeg',
    [
      '-loglevel', 'warning',
      '-f', 'webm',
      '-i', 'pipe:0',
      '-c:v', 'libx264',
      '-preset', 'veryfast',
      '-tune', 'zerolatency',
      '-b:v', '2500k',
      '-maxrate', '2500k',
      '-bufsize', '5000k',
      '-pix_fmt', 'yuv420p',
      '-g', '60',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-ar', '44100',
      '-f', 'flv',
      rtmpTargetUrl,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  proc.stderr?.on('data', (chunk: Buffer) => {
    const msg = chunk.toString().trim();
    if (msg) console.warn(`[rtmp-relay:${key}] ${msg}`);
  });

  proc.on('exit', () => {
    const relays = getRelayMap();
    if (relays.get(key)?.proc === proc) {
      relays.delete(key);
    }
  });

  proc.on('error', (err) => {
    console.error(`[rtmp-relay:${key}] spawn error:`, err);
    const relays = getRelayMap();
    if (relays.get(key)?.proc === proc) {
      relays.delete(key);
    }
  });

  getRelayMap().set(key, { proc, startedAt: Date.now() });
}

export function writeRtmpChunk(key: string, chunk: Buffer): boolean {
  const entry = getRelayMap().get(key);
  if (!entry || entry.proc.killed || entry.proc.exitCode !== null) {
    return false;
  }
  if (!entry.proc.stdin || entry.proc.stdin.destroyed || !entry.proc.stdin.writable) {
    return false;
  }
  return entry.proc.stdin.write(chunk);
}
