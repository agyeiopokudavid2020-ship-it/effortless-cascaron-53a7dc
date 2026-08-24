const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

if (!PAYSTACK_SECRET_KEY) {
  console.warn('PAYSTACK_SECRET_KEY environment variable is missing.');
}

export interface InitializePaymentParams {
  email: string;
  amount: number; // In GHS (will be converted to pesewas: GHS * 100)
  orderId: string;
  callbackUrl?: string;
  metadata?: Record<string, any>;
  subaccount?: string; // Paystack subaccount code for split payment
}

export async function initializePaystackTransaction({
  email,
  amount,
  orderId,
  callbackUrl,
  metadata = {},
  subaccount,
}: InitializePaymentParams) {
  const amountInPesewas = Math.round(amount * 100);

  const response = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      amount: amountInPesewas,
      currency: 'GHS',
      reference: `ORD-${orderId}-${Date.now()}`,
      callback_url: callbackUrl || `${process.env.NEXTAUTH_URL}/checkout/verify`,
      metadata: {
        orderId,
        ...metadata,
      },
      ...(subaccount ? { subaccount } : {}),
    }),
  });

  const data = await response.json();

  if (!data.status) {
    throw new Error(data.message || 'Failed to initialize Paystack transaction');
  }

  return data.data; // Returns { authorization_url, access_code, reference }
}

export async function verifyPaystackTransaction(reference: string) {
  const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  const data = await response.json();

  if (!data.status) {
    throw new Error(data.message || 'Failed to verify Paystack transaction');
  }

  return data.data; // Contains status, reference, amount, gateway_response, metadata
}