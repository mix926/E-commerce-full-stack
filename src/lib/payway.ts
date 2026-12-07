import crypto from 'crypto';

// ─── Config ──────────────────────────────────────────────────────────────────

const MERCHANT_ID = process.env.ABA_PAYWAY_MERCHANT_ID!;
const API_KEY = process.env.ABA_PAYWAY_API_KEY!;
const BASE_URL = process.env.ABA_PAYWAY_BASE_URL ?? 'https://checkout-sandbox.payway.com.kh';

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Returns the current UTC time in ABA's required format: YYYYMMDDHHmmss */
export function getReqTime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    d.getUTCFullYear() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds())
  );
}

/**
 * HMAC-SHA512 hash then Base64-encode.
 * The field concatenation order is mandated by ABA's docs.
 */
export function generateHash(fields: {
  req_time: string;
  tran_id: string;
  amount: string;
  items?: string;
  shipping?: string;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  type?: string;
  payment_option?: string;
  return_url?: string;
  cancel_url?: string;
  continue_success_url?: string;
  return_deeplink?: string;
  currency?: string;
  custom_fields?: string;
  return_params?: string;
  payout?: string;
  lifetime?: string;
  additional_params?: string;
  google_pay_token?: string;
  skip_success_page?: string;
}): string {
  const raw =
    (fields.req_time ?? '') +
    MERCHANT_ID +
    (fields.tran_id ?? '') +
    (fields.amount ?? '') +
    (fields.items ?? '') +
    (fields.shipping ?? '') +
    (fields.firstname ?? '') +
    (fields.lastname ?? '') +
    (fields.email ?? '') +
    (fields.phone ?? '') +
    (fields.type ?? '') +
    (fields.payment_option ?? '') +
    (fields.return_url ?? '') +
    (fields.cancel_url ?? '') +
    (fields.continue_success_url ?? '') +
    (fields.return_deeplink ?? '') +
    (fields.currency ?? '') +
    (fields.custom_fields ?? '') +
    (fields.return_params ?? '') +
    (fields.payout ?? '') +
    (fields.lifetime ?? '') +
    (fields.additional_params ?? '') +
    (fields.google_pay_token ?? '') +
    (fields.skip_success_page ?? '');

  return crypto.createHmac('sha512', API_KEY).update(raw).digest('base64');
}

/**
 * HMAC hash for check-transaction (simpler — only req_time + merchant_id + tran_id).
 */
export function generateCheckHash(req_time: string, tran_id: string): string {
  const raw = req_time + MERCHANT_ID + tran_id;
  return crypto.createHmac('sha512', API_KEY).update(raw).digest('base64');
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AbaCheckResult {
  paymentStatus: 'APPROVED' | 'PENDING' | 'DECLINED' | 'REFUNDED' | 'CANCELLED' | 'PRE-AUTH';
  paymentStatusCode: number;
  paymentAmount: number;
  paymentCurrency: string;
  apv: string;
}

// ─── Main helpers ─────────────────────────────────────────────────────────────
export async function checkTransaction(tranId: string): Promise<AbaCheckResult> {
  const req_time = getReqTime();
  const hash = generateCheckHash(req_time, tranId);

  const res = await fetch(
    `${BASE_URL}/api/payment-gateway/v1/payments/check-transaction-2`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        req_time,
        merchant_id: MERCHANT_ID,
        tran_id: tranId,
        hash,
      }),
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    throw new Error(`ABA check-transaction HTTP ${res.status}`);
  }

  const json = await res.json();

  if (json.status?.code !== '00') {
    throw new Error(`ABA check-transaction error ${json.status?.code}: ${json.status?.message}`);
  }

  return {
    paymentStatus: json.data.payment_status,
    paymentStatusCode: json.data.payment_status_code,
    paymentAmount: json.data.payment_amount,
    paymentCurrency: json.data.payment_currency,
    apv: json.data.apv,
  };
}

export { BASE_URL, MERCHANT_ID };
