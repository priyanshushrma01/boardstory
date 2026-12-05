import { NextResponse, after } from 'next/server';
import { validateEngraving } from '@/lib/engraving';
import { digits, normaliseMobile, validateCustomer, type AddressInput, type CustomerInput } from '@/lib/order-validation';
import { placeOrder } from '@/server/orders';
import { sendOrderAlert } from '@/server/order-alert';
import { getPincodeChecker } from '@/server/pincode';
import { MAX_ATTEMPTS, MAX_ORDERS, allowed, clientIp, hit } from '@/server/rate-limit';

const str = (v: unknown) => (typeof v === 'string' ? v : '');

/** POST /api/orders — re-validates everything server-side (HANDOFF §8). No personal data is logged. */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!hit('a:' + ip, MAX_ATTEMPTS) || !allowed('o:' + ip, MAX_ORDERS)) {
    return NextResponse.json({ error: 'Too many orders from this connection. Please try again shortly.' }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  // Honeypot: real customers never see or fill this field.
  if (str(body.company_website).trim()) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const eng = validateEngraving(body.engraving);
  if (!eng.ok) return NextResponse.json({ error: eng.error, field: 'engraving' }, { status: 422 });

  const c = (body.customer ?? {}) as Record<string, unknown>;
  const a = (body.address ?? {}) as Record<string, unknown>;
  const customer: CustomerInput = { name: str(c.name), mobile: str(c.mobile) };
  const address: AddressInput = {
    pincode: str(a.pincode),
    city: str(a.city),
    house: str(a.house),
    area: str(a.area),
    landmark: str(a.landmark),
    state: str(a.state),
  };
  const errors = validateCustomer(customer, address);
  if (Object.keys(errors).length) return NextResponse.json({ error: 'Please check your details.', errors }, { status: 422 });

  const needsSpelling = eng.value.mode !== 'none';
  if (needsSpelling && body.spellingConfirmed !== true) {
    return NextResponse.json({ error: 'Spelling not confirmed.', field: 'spelling' }, { status: 422 });
  }

  const pincode = digits(address.pincode);
  const serviceability = await getPincodeChecker().check(pincode);
  if (serviceability === 'unserviceable') {
    return NextResponse.json(
      { error: 'Please check your details.', errors: { pincode: 'We can’t deliver to this pincode yet.' } },
      { status: 422 },
    );
  }

  try {
    const order = await placeOrder({
      engraving: eng.value,
      customer: { name: customer.name.trim(), mobile: '+91' + normaliseMobile(customer.mobile) },
      address: {
        pincode,
        city: address.city.trim(),
        house: address.house.trim(),
        area: address.area.trim(),
        landmark: address.landmark.trim(),
        state: address.state.trim(),
      },
      amountInr: 0, // set from config by placeOrder
      paymentMethod: 'cod',
      spellingConfirmed: needsSpelling,
      serviceability,
    });
    hit('o:' + ip, MAX_ORDERS);
    after(() => sendOrderAlert(order, new URL(req.url).origin));
    return NextResponse.json({ ref: order.ref }, { status: 201 });
  } catch (e) {
    // Log the failure type only — never the request body or DB error text (it can echo query params).
    const code = (e as { code?: string; cause?: { code?: string } })?.code ?? (e as { cause?: { code?: string } })?.cause?.code;
    console.error('[orders] could not place order:', e instanceof Error ? e.name : 'unknown', code ?? '');
    return NextResponse.json({ error: 'We couldn’t place your order just now. Please try again.' }, { status: 500 });
  }
}
