import type {
  PayrollRecord,
  SaveDeclarationRequest,
  StoreDocumentRequest,
  StoreDocumentResponse,
  TaxDeclaration,
} from '@arthsaathi/contracts';

export interface PayrollGateway {
  storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse>;
  getRecords(userId: string): Promise<PayrollRecord[]>;
  getDeclarations(userId: string): Promise<TaxDeclaration[]>;
  saveDeclaration(userId: string, req: SaveDeclarationRequest): Promise<TaxDeclaration>;
}
