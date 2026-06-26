import { buildPayslipExtraction } from '@arthsaathi/test-utils';
import type { Services } from '../../config/container';
import { createAuthChannel } from '../../core/auth-channel';
import type { TokenStore } from '../../core/ports/token-store';

export class MemoryTokenStore implements TokenStore {
  private token: string | null = null;
  get() {
    return this.token;
  }
  set(token: string) {
    this.token = token;
  }
  clear() {
    this.token = null;
  }
}

/** Fake services for component tests (no network); override individual members. */
export function buildFakeServices(overrides: Partial<Services> = {}): Services {
  return {
    tokens: new MemoryTokenStore(),
    authChannel: createAuthChannel(),
    loginUser: async () => ({ accessToken: 'tok-test', userId: 'emp-1', expiresAt: 'x' }),
    getPayrollRecords: async () => [],
    uploadPayslip: async () => ({
      documentId: 'doc-1',
      extracted: buildPayslipExtraction(),
      payrollRecordId: 'rec-1',
    }),
    askQuestion: async () => ({
      answer: 'grounded answer',
      groundedOn: { payrollRecordIds: ['rec-1'], documentIds: [] },
      assumptions: [],
    }),
    explainComponent: async (req) => ({
      component: req.component,
      explanation: `explanation of ${req.component}`,
      groundedOn: { payrollRecordIds: ['rec-1'], documentIds: [] },
    }),
    simulateTax: async () => ({
      current: 117000,
      projected: 85800,
      delta: 31200,
      assumptions: ['Old tax regime'],
    }),
    getDeclarations: async () => [],
    saveDeclaration: async (req) => ({
      financialYear: req.financialYear,
      declared: req.declared,
      updatedAt: 'x',
    }),
    buildChecklist: async () => ({ financialYear: '2024-25', items: [] }),
    ...overrides,
  };
}
