export type LogLevel = 'info' | 'warn' | 'error';

export interface Logger {
  info(msg: string, meta?: Record<string, unknown>): void;
  warn(msg: string, meta?: Record<string, unknown>): void;
  error(msg: string, meta?: Record<string, unknown>): void;
}

/** Minimal structured JSON logger. `error` goes to stderr, the rest to stdout. */
export function createLogger(name: string): Logger {
  const emit =
    (level: LogLevel) =>
    (msg: string, meta?: Record<string, unknown>): void => {
      const entry = {
        level,
        name,
        msg,
        time: new Date().toISOString(),
        ...(meta ? { meta } : {}),
      };
      const line = JSON.stringify(entry);
      if (level === 'error') {
        console.error(line);
      } else {
        console.log(line);
      }
    };

  return { info: emit('info'), warn: emit('warn'), error: emit('error') };
}
