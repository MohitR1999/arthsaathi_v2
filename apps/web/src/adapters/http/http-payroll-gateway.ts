import type { PayrollRecord, SaveDeclarationRequest, TaxDeclaration } from '@arthsaathi/contracts';
import type { PayrollGateway } from '../../core/ports/payroll-gateway';
import type { BaseClient } from './base-client';

export class HttpPayrollGateway implements PayrollGateway {
  constructor(private readonly client: BaseClient) {}

  async getRecords(): Promise<PayrollRecord[]> {
    const { records } = await this.client.request<{ records: PayrollRecord[] }>(
      '/api/payroll/records',
    );
    return records;
  }

  async getDeclarations(): Promise<TaxDeclaration[]> {
    const { declarations } = await this.client.request<{ declarations: TaxDeclaration[] }>(
      '/api/declarations',
    );
    return declarations;
  }

  saveDeclaration(req: SaveDeclarationRequest): Promise<TaxDeclaration> {
    return this.client.request<TaxDeclaration>('/api/declarations', { method: 'POST', body: req });
  }
}
