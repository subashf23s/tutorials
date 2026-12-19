import crypto from 'crypto'

export interface RazorpayOrderInput {
  amount: number // minor units (paise for INR)
  currency?: string
  receipt?: string
  notes?: Record<string, string>
}

/* Create a Razorpay order (server-side, uses test or live keys depending on env). */
export async function createOrder(
  keyId: string,
  keySecret: string,
  input: RazorpayOrderInput,
): Promise<any> {
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64')
  const res = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`Razorpay order creation failed (${res.status}): ${text}`)
  }
  return JSON.parse(text)
}

/* Verify razorpay_payment_id signature: order_id|payment_id signed with key_secret. */
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string,
): boolean {
  const body = `${orderId}|${paymentId}`
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')
  return expected === signature
}

/* Verify Razorpay webhook signature over the raw request body. */
export function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string,
): boolean {
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  return expected === signature
}
