import { buildPayrollRecord } from '@arthsaathi/test-utils';
import { HttpResponse, http } from 'msw';
import type { TokenStore } from '../../core/ports/token-store';
import { server } from '../../ui/test/server';
import { createBaseClient } from './base-client';
import { HttpPayrollGateway } from './http-payroll-gateway';

class MemTokenStore implements TokenStore {
  private token: string | null = 'tok';
  get() {
    return this.token;
  }
  set(t: string) {
    this.token = t;
  }
  clear() {
    this.token = null;
  }
}

describe('HttpPayrollGateway (MSW)', () => {
  it('GETs /api/payroll/records (with bearer) and unwraps the array', async () => {
    let auth: string | null = null;
    server.use(
      http.get('http://bff/api/payroll/records', ({ request }) => {
        auth = request.headers.get('authorization');
        return HttpResponse.json({ records: [buildPayrollRecord({ id: 'r1', netPay: 72300 })] });
      }),
    );
    const client = createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() });

    const records = await new HttpPayrollGateway(client).getRecords();

    expect(records.map((r) => r.id)).toEqual(['r1']);
    expect(auth).toBe('Bearer tok');
  });

  it('lists and saves declarations', async () => {
    const decl = { financialYear: '2024-25', declared: { sec80C: 1, sec80D: 0, hraClaim: 0, homeLoanInterest: 0 }, updatedAt: 'x' };
    server.use(
      http.get('http://bff/api/declarations', () => HttpResponse.json({ declarations: [decl] })),
      http.post('http://bff/api/declarations', () => HttpResponse.json(decl)),
    );
    const gw = new HttpPayrollGateway(createBaseClient({ baseUrl: 'http://bff', tokens: new MemTokenStore() }));

    expect((await gw.getDeclarations())[0]?.financialYear).toBe('2024-25');
    expect((await gw.saveDeclaration({ financialYear: '2024-25', declared: decl.declared })).financialYear).toBe('2024-25');
  });
});
