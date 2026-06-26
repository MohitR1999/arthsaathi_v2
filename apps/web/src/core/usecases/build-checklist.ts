import type { ChecklistRequest, ChecklistResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/advisor-gateway';

export const buildChecklist =
  (deps: { advisor: AdvisorGateway }) =>
  (req: ChecklistRequest): Promise<ChecklistResponse> =>
    deps.advisor.checklist(req);
