import crypto from "crypto";

const PAYSTACK_BASE_URL = "https://api.paystack.co";

export function isPaystackConfigured(): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY;
  return Boolean(key && key.startsWith("sk_") && !key.includes("your_paystack"));
}

function getPaystackSecretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !isPaystackConfigured()) {
    throw new Error("Paystack secret key is not configured.");
  }
  return key;
}

export interface PaystackInitParams {
  email: string;
  amountMinorUnits: number; // pesewas / cents
  reference: string;
  currency: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface PaystackInitResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializePaystackTransaction(
  params: PaystackInitParams
): Promise<PaystackInitResponse> {
  const secretKey = getPaystackSecretKey();

  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: Math.round(params.amountMinorUnits),
      reference: params.reference,
      currency: params.currency.toUpperCase(),
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
  });

  const payload = await res.json();
  if (!res.ok || !payload.status || !payload.data) {
    throw new Error(
      payload?.message || "Paystack transaction initialization failed."
    );
  }

  return payload.data as PaystackInitResponse;
}

export interface PaystackVerifyData {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
  metadata?: Record<string, unknown>;
}

export async function verifyPaystackTransaction(
  reference: string
): Promise<PaystackVerifyData | null> {
  if (!isPaystackConfigured()) return null;
  const secretKey = getPaystackSecretKey();

  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${secretKey}`,
      },
      cache: "no-store",
    }
  );

  const payload = await res.json();
  if (!res.ok || !payload.status || !payload.data) {
    return null;
  }

  return payload.data as PaystackVerifyData;
}

export function verifyPaystackWebhookSignature(
  rawBody: string,
  signature: string | null
): boolean {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !signature) return false;
  const hash = crypto
    .createHmac("sha512", secret)
    .update(rawBody)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature));
  } catch {
    return false;
  }
}
