import type { PayrollRecord, StoreDocumentRequest, StoreDocumentResponse } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../application/ports/outbound/payroll-gateway';

export class FakePayrollGateway implements PayrollGateway {
  readonly storeCalls: Array<{ userId: string; req: StoreDocumentRequest }> = [];
  readonly recordsCalls: string[] = [];
  recordsByUser = new Map<string, PayrollRecord[]>();

  async storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse> {
    this.storeCalls.push({ userId, req });
    return { documentId: 'doc-1', status: 'uploaded' };
  }

  async getRecords(userId: string): Promise<PayrollRecord[]> {
    this.recordsCalls.push(userId);
    return this.recordsByUser.get(userId) ?? [];
  }
}
