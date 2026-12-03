import 'server-only';
import type { Serviceability } from './orders/types';

/**
 * PIN code serviceability (HANDOFF §12.3). Today every syntactically valid PIN is accepted
 * and stored as 'unverified'; the team verifies serviceability before confirming an order.
 * Swap in a courier-backed checker (e.g. Shiprocket) here — callers don't change.
 */
export interface PincodeChecker {
  check(pincode: string): Promise<Serviceability>;
}

export const acceptAllPincodes: PincodeChecker = {
  async check() {
    return 'unverified';
  },
};

export function getPincodeChecker(): PincodeChecker {
  return acceptAllPincodes;
}
