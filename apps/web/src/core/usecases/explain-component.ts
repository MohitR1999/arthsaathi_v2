import type { ExplainRequest, ExplainResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/advisor-gateway';

export const explainComponent =
  (deps: { advisor: AdvisorGateway }) =>
  (req: ExplainRequest): Promise<ExplainResponse> =>
    deps.advisor.explain(req);
