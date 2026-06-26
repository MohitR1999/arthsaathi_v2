import type { SimulateTaxRequest, SimulateTaxResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/outbound/advisor-gateway';

export class SimulateTax {
  constructor(private readonly advisor: AdvisorGateway) {}

  async execute(userId: string, req: SimulateTaxRequest): Promise<SimulateTaxResponse> {
    return this.advisor.simulateTax(userId, req);
  }
}
