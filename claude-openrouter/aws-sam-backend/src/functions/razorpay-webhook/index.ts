import type { APIGatewayProxyEvent } from 'aws-lambda'
import { QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import {
  docClient,
  pkPurchase,
  skPurchaseUser,
  gs2pkPurchaseByOrder,
  TABLE_NAME,
} from '../../lib/dynamodb'
import { verifyWebhookSignature } from '../../lib/razorpay'
import { error, success } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod !== 'POST') {
    return error(405, 'Method not allowed')
  }

  const tableName = TABLE_NAME
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!tableName || !webhookSecret) {
    return error(500, 'Server is not configured')
  }

  /* Razorpay signs the raw request body. Reconstruct it exactly. */
  const rawBody: string = event.isBase64Encoded
    ? Buffer.from(event.body ?? '', 'base64').toString('utf8')
    : event.body ?? ''

  const headers: Record<string, string> = (event.headers ?? {}) as Record<string, string>
  const signature =
    headers['X-Razorpay-Signature'] ?? headers['x-razorpay-signature'] ?? ''

  if (!signature || !verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return error(401, 'Invalid webhook signature')
  }

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return error(400, 'Invalid JSON payload')
  }

  const eventType = payload.event
  const payment = payload.payload?.payment?.entity
  const orderId = payment?.order_id
  const paymentId = payment?.id

  /* Only act on payment capture/failure events for orders we track. */
  if (orderId && (eventType === 'payment.captured' || eventType === 'payment.failed')) {
    const out = await docClient.send(
      new QueryCommand({
        TableName: tableName,
        IndexName: 'gs2',
        KeyConditionExpression: 'gs2pk = :oid',
        ExpressionAttributeValues: { ':oid': gs2pkPurchaseByOrder(orderId) },
        Limit: 1,
      }),
    )
    const purchase = out.Items?.[0]
    if (purchase) {
      const status = eventType === 'payment.captured' ? 'paid' : 'failed'
      if (purchase.status !== status) {
        const sets: string[] = ['#s = :s', 'updatedAt = :now']
        const names: Record<string, string> = { '#s': 'status' }
        const values: Record<string, any> = {
          ':s': status,
          ':now': new Date().toISOString(),
        }
        if (paymentId) {
          sets.push('razorpayPaymentId = :pid')
          values[':pid'] = paymentId
        }

        await docClient.send(
          new UpdateCommand({
            TableName: tableName,
            Key: { pk: pkPurchase(purchase.purchaseId), sk: skPurchaseUser(purchase.userId) },
            UpdateExpression: `SET ${sets.join(', ')}`,
            ExpressionAttributeNames: names,
            ExpressionAttributeValues: values,
          }),
        )
      }
    }
  }

  // Always acknowledge receipt so Razorpay stops retrying.
  return success({ status: 'ok' })
}
