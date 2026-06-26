import type { QaRequest, QaResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/outbound/advisor-gateway';

export class AskQuestion {
  constructor(private readonly advisor: AdvisorGateway) {}

  async execute(userId: string, req: QaRequest): Promise<QaResponse> {
    return this.advisor.ask(userId, req);
  }
}
