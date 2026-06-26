import type { StoreDocumentRequest, StoreDocumentResponse } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../application/ports/outbound/payroll-gateway';

export class FakePayrollGateway implements PayrollGateway {
  readonly storeCalls: Array<{ userId: string; req: StoreDocumentRequest }> = [];

  async storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse> {
    this.storeCalls.push({ userId, req });
    return { documentId: 'doc-1', status: 'uploaded' };
  }
}
