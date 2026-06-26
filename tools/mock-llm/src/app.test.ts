import { payslipExtractionSchema } from '@arthsaathi/contracts';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createMockLlmApp } from './app';

describe('mock-llm POST /llm/query', () => {
  it('returns a schema-valid extraction for kind=extract', async () => {
    const res = await request(createMockLlmApp())
      .post('/llm/query')
      .send({ prompt: 'extract this', metadata: { kind: 'extract' } });

    expect(res.status).toBe(200);
    const parsed = payslipExtractionSchema.parse(JSON.parse(res.body.text));
    expect(parsed.netPay).not.toBeNull();
  });

  it('returns a non-empty grounded answer for kind=qa', async () => {
    const res = await request(createMockLlmApp())
      .post('/llm/query')
      .send({ prompt: 'why is my net salary lower?', metadata: { kind: 'qa' } });

    expect(res.status).toBe(200);
    expect(typeof res.body.text).toBe('string');
    expect(res.body.text.length).toBeGreaterThan(0);
  });
});
