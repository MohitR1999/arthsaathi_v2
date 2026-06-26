import type {
  PayrollRecord,
  SaveDeclarationRequest,
  StoreDocumentRequest,
  StoreDocumentResponse,
  TaxDeclaration,
} from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../application/ports/outbound/payroll-gateway';

export class FakePayrollGateway implements PayrollGateway {
  readonly storeCalls: Array<{ userId: string; req: StoreDocumentRequest }> = [];
  readonly recordsCalls: string[] = [];
  readonly saveDeclarationCalls: Array<{ userId: string; req: SaveDeclarationRequest }> = [];
  recordsByUser = new Map<string, PayrollRecord[]>();
  declarationsByUser = new Map<string, TaxDeclaration[]>();

  async storeDocument(userId: string, req: StoreDocumentRequest): Promise<StoreDocumentResponse> {
    this.storeCalls.push({ userId, req });
    return { documentId: 'doc-1', status: 'uploaded' };
  }

  async getRecords(userId: string): Promise<PayrollRecord[]> {
    this.recordsCalls.push(userId);
    return this.recordsByUser.get(userId) ?? [];
  }

  async getDeclarations(userId: string): Promise<TaxDeclaration[]> {
    return this.declarationsByUser.get(userId) ?? [];
  }

  async saveDeclaration(userId: string, req: SaveDeclarationRequest): Promise<TaxDeclaration> {
    this.saveDeclarationCalls.push({ userId, req });
    return { financialYear: req.financialYear, declared: req.declared, updatedAt: 'x' };
  }
}
