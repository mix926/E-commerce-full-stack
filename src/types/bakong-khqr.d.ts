/**
 * Type declarations for the official bakong-khqr SDK (CommonJS, no bundled types).
 * Package: bakong-khqr@1.0.20 — https://gitlab.nbc.gov.kh/khqr/sdk-javascript
 */

declare module 'bakong-khqr' {
  export const khqrData: {
    currency: { usd: string; khr: string };
    merchantType: { individual: string; merchant: string };
  };

  export interface IndividualOptionalData {
    accountInformation?: unknown;
    acquiringBank?: string;
    currency?: string;
    amount?: number;
    billNumber?: string;
    storeLabel?: string;
    terminalLabel?: string;
    mobileNumber?: string;
    purposeOfTransaction?: string;
    languagePreference?: string;
    merchantNameAlternateLanguage?: string;
    merchantCityAlternateLanguage?: string;
    expirationTimestamp?: number;
  }

  export class IndividualInfo {
    constructor(
      bakongAccountID: string,
      merchantName: string,
      merchantCity: string,
      optional?: IndividualOptionalData
    );
  }

  export class MerchantInfo extends IndividualInfo {
    constructor(
      bakongAccountID: string,
      merchantName: string,
      merchantCity: string,
      merchantID: string,
      acquiringBank: string,
      optional?: IndividualOptionalData
    );
  }

  export interface KHQRResponse<T> {
    status: { code: number; errorCode: number | null; message: string | null } | null;
    data: T | null;
  }

  export class BakongKHQR {
    constructor(token?: string);
    generateIndividual(individualInfo: IndividualInfo): KHQRResponse<{ qr: string; md5: string }>;
    generateMerchant(merchantInfo: MerchantInfo): KHQRResponse<{ qr: string; md5: string }>;
    static verify(KHQRString: string): { isValid: boolean };
  }
}
