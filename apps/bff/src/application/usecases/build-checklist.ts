import type { ChecklistRequest, ChecklistResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/outbound/advisor-gateway';

export class BuildChecklist {
  constructor(private readonly advisor: AdvisorGateway) {}

  async execute(userId: string, req: ChecklistRequest): Promise<ChecklistResponse> {
    return this.advisor.checklist(userId, req);
  }
}
