import type { PayrollRecord, StoreDocumentRequest, StoreDocumentResponse } from '@arthsaathi/contracts';

export interface PayrollGateway {
  storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse>;
  getRecords(userId: string): Promise<PayrollRecord[]>;
}
