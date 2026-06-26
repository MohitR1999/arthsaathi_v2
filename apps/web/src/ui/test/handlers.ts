import { HttpResponse, http } from 'msw';

/** Default happy-path handlers; tests override per-case with server.use(...). */
export const handlers = [
  http.post('*/api/login', () =>
    HttpResponse.json({ accessToken: 'tok_default', userId: 'emp-1', expiresAt: 'x' }),
  ),
  http.get('*/api/payroll/records', () => HttpResponse.json({ records: [] })),
];
