/** Customer + address rules (HANDOFF §7), shared by the checkout form and POST /api/orders. */

export interface CustomerInput {
  name: string;
  mobile: string;
}
export interface AddressInput {
  pincode: string;
  city: string;
  house: string;
  area: string;
  landmark: string;
  state: string;
}

export type FieldKey = 'name' | 'mobile' | 'pincode' | 'city' | 'house' | 'area' | 'landmark' | 'state';
export type FieldErrors = Partial<Record<FieldKey, string>>;

export const FIELD_MAX: Record<FieldKey, number> = {
  name: 80,
  mobile: 11,
  pincode: 6,
  city: 80,
  house: 120,
  area: 160,
  landmark: 120,
  state: 60,
};

export const digits = (v: string) => String(v || '').replace(/\D/g, '');

/** Accepts "98200 12345", "+91 98200 12345", "09820012345" → "9820012345" (or the raw digits if not 10). */
export function normaliseMobile(v: string): string {
  let d = digits(v);
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d;
}

export function validateCustomer(c: CustomerInput, a: AddressInput): FieldErrors {
  const e: FieldErrors = {};
  const name = (c.name || '').trim();
  if (!name || name.length < 2) e.name = 'Please enter the name for delivery.';
  if (!/^[6-9]\d{9}$/.test(normaliseMobile(c.mobile))) e.mobile = 'Enter a 10-digit mobile number.';
  if (!/^[1-9]\d{5}$/.test(digits(a.pincode))) e.pincode = 'Enter a 6-digit pincode.';
  if (!(a.house || '').trim()) e.house = 'Add your flat or house number.';
  if (!(a.area || '').trim()) e.area = 'Add your street or area.';
  if (!(a.city || '').trim()) e.city = 'Add your city.';
  if (!(a.state || '').trim()) e.state = 'Add your state.';
  const vals: Record<FieldKey, string> = { ...c, ...a };
  (Object.keys(FIELD_MAX) as FieldKey[]).forEach((k) => {
    if (!e[k] && String(vals[k] || '').length > FIELD_MAX[k] + (k === 'mobile' ? 6 : 0)) e[k] = 'This is too long.';
  });
  return e;
}

export const SPELLING_ERROR = 'Please confirm your engraving — we can’t change wood once it’s engraved.';
