/**
 * Bakong KHQR integration layer.
 *
 * - KHQR string + MD5 generated locally with the official NBC SDK (bakong-khqr).
 * - QR rendered to a data-URL PNG with the `qrcode` package.
 * - Payment verification via the Bakong Open API
 *   (POST /v1/check_transaction_by_md5) authenticated with the Bearer token.
 * - Token renewal via POST /v1/renew_token (requires the registered email).
 */

import { BakongKHQR, IndividualInfo, khqrData } from 'bakong-khqr';
import QRCode from 'qrcode';

// ─── Config ──────────────────────────────────────────────────────────────────

const BAKONG_TOKEN = process.env.BAKONG_TOKEN ?? '';
const BAKONG_ACCOUNT_ID = process.env.BAKONG_ACCOUNT_ID ?? '';
const MERCHANT_NAME = (process.env.BAKONG_MERCHANT_NAME ?? 'E-Commerce Store').slice(0, 25);
const MERCHANT_CITY = (process.env.BAKONG_MERCHANT_CITY ?? 'Phnom Penh').slice(0, 15);
const BAKONG_API_BASE = (process.env.BAKONG_API_BASE_URL ?? 'https://api-bakong.nbc.gov.kh/v1').replace(/\/$/, '');
const BAKONG_EMAIL = process.env.BAKONG_EMAIL ?? '';

/** QR lifetime in milliseconds (15 minutes). */
export const QR_LIFETIME_MS = 15 * 60 * 1000;

// ─── Types ───────────────────────────────────────────────────────────────────

export interface GeneratedKHQR {
  qr: string;
  md5: string;
  expiresAt: number;
}

export interface BakongTransaction {
  hash: string;
  fromAccountId: string;
  toAccountId: string;
  currency: string;
  amount: number;
  description: string | null;
  createdDateMs: number;
  acknowledgedDateMs: number;
  externalRef: string | null;
}

export interface CheckResult {
  paid: boolean;
  transaction: BakongTransaction | null;
}

// ─── KHQR generation ─────────────────────────────────────────────────────────

/**
 * Generates a dynamic KHQR string for a given order.
 * `billNumber` ties the QR to the order so it shows up in the payer's app.
 */
export function generateKHQRForOrder(params: {
  amount: number;
  billNumber: string;
}): GeneratedKHQR {
  if (!BAKONG_ACCOUNT_ID || BAKONG_ACCOUNT_ID === 'yourname@aclb') {
    throw new Error('BAKONG_ACCOUNT_ID is not configured in .env.local');
  }

  const expiresAt = Date.now() + QR_LIFETIME_MS;

  const info = new IndividualInfo(BAKONG_ACCOUNT_ID, MERCHANT_NAME, MERCHANT_CITY, {
    currency: khqrData.currency.usd,
    amount: params.amount,
    billNumber: params.billNumber.slice(0, 25),
    storeLabel: 'ONLINE',
    terminalLabel: 'WEB',
    purposeOfTransaction: 'Payment for order',
    expirationTimestamp: expiresAt,
  });

  const khqr = new BakongKHQR().generateIndividual(info);

  if (!khqr?.data?.qr || !khqr?.data?.md5) {
    const msg = khqr?.status?.message ?? 'KHQR generation failed';
    throw new Error(`KHQR error: ${msg}`);
  }

  return { qr: khqr.data.qr, md5: khqr.data.md5, expiresAt };
}

/**
 * Renders a KHQR string into a base64 PNG data URL.
 */
export async function renderQRImage(qr: string): Promise<string> {
  return QRCode.toDataURL(qr, {
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 512,
    color: { dark: '#000000', light: '#ffffff' },
  });
}

// ─── Payment verification ─────────────────────────────────────────────────────

/**
 * Checks the Bakong Open API for a completed transaction matching the MD5
 * of a generated KHQR.
 *
 * Returns { paid: true, transaction } when the payment has been made,
 * { paid: false, transaction: null } otherwise.
 */
export async function checkTransactionByMD5(md5: string): Promise<CheckResult> {
  const res = await fetch(`${BAKONG_API_BASE}/check_transaction_by_md5`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${BAKONG_TOKEN}`,
    },
    body: JSON.stringify({ md5 }),
    cache: 'no-store',
  });

  // responseCode 0 = paid, 1 = not found / not paid yet
  const json = await res.json().catch(() => null);

  if (!json) return { paid: false, transaction: null };

  if (json.responseCode === 0 && json.data?.hash) {
    return { paid: true, transaction: json.data as BakongTransaction };
  }

  return { paid: false, transaction: null };
}

// ─── Token renewal ───────────────────────────────────────────────────────────

/**
 * Decodes the JWT payload (without verifying) to read the expiry.
 */
export function getTokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64').toString('utf8')
    );
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const exp = getTokenExpiry(token);
  return exp == null ? true : Date.now() > exp;
}

/**
 * Renews the Bakong token using the email registered at
 * https://api-bakong.nbc.gov.kh. Returns the new token or null.
 */
export async function renewBakongToken(): Promise<string | null> {
  if (!BAKONG_EMAIL) return null;

  const res = await fetch(`${BAKONG_API_BASE}/renew_token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: BAKONG_EMAIL }),
    cache: 'no-store',
  });

  if (!res.ok) return null;

  const json = await res.json().catch(() => null);
  return json?.data?.token ?? null;
}
