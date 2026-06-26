import type { StoreDocumentRequest, StoreDocumentResponse } from '@arthsaathi/contracts';

export interface PayrollGateway {
  storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse>;
}
