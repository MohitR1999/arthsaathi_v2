import type { PayrollRecord, SaveDeclarationRequest, TaxDeclaration } from '@arthsaathi/contracts';

/** Outbound port: the BFF derives identity from the token, so no userId is sent. */
export interface PayrollGateway {
  getRecords(): Promise<PayrollRecord[]>;
  getDeclarations(): Promise<TaxDeclaration[]>;
  saveDeclaration(req: SaveDeclarationRequest): Promise<TaxDeclaration>;
}
