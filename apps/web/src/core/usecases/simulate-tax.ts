import type { SimulateTaxRequest, SimulateTaxResponse } from '@arthsaathi/contracts';
import type { AdvisorGateway } from '../ports/advisor-gateway';

export const simulateTax =
  (deps: { advisor: AdvisorGateway }) =>
  (req: SimulateTaxRequest): Promise<SimulateTaxResponse> =>
    deps.advisor.simulateTax(req);
