import type { PayrollRecord } from '@arthsaathi/contracts';

/** Outbound port: the BFF derives identity from the token, so no userId is sent. */
export interface PayrollGateway {
  getRecords(): Promise<PayrollRecord[]>;
}
