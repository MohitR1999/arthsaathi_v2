import type { ExplainRequest, ExplainResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/outbound/advisor-gateway';

export class ExplainComponent {
  constructor(private readonly advisor: AdvisorGateway) {}

  async execute(userId: string, req: ExplainRequest): Promise<ExplainResponse> {
    return this.advisor.explain(userId, req);
  }
}
