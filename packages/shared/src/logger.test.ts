import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from './logger';

afterEach(() => vi.restoreAllMocks());

describe('createLogger', () => {
  it('emits structured JSON with level, name, and message', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    createLogger('payroll').info('stored document', { documentId: 'doc-1' });

    expect(spy).toHaveBeenCalledOnce();
    const entry = JSON.parse(spy.mock.calls[0]![0] as string);
    expect(entry).toMatchObject({
      level: 'info',
      name: 'payroll',
      msg: 'stored document',
      meta: { documentId: 'doc-1' },
    });
  });

  it('routes errors to console.error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    createLogger('bff').error('boom');
    expect(spy).toHaveBeenCalledOnce();
  });
});
