import type { QaRequest, QaResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/advisor-gateway';

export const askQuestion =
  (deps: { advisor: AdvisorGateway }) =>
  (req: QaRequest): Promise<QaResponse> =>
    deps.advisor.ask(req);
