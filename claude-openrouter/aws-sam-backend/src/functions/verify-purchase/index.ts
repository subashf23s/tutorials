import type { APIGatewayProxyEvent } from 'aws-lambda'
import { QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { docClient } from '../../lib/dynamodb'
import { verifyPaymentSignature } from '../../lib/razorpay'
import { error, optionsResponse, success, getUserId } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'POST') return error(405, 'Method not allowed')

  const userId = getUserId(event)
  if (!userId) {
    return error(401, 'Unauthorized')
  }

  let body: any
  try {
    body = JSON.parse(event.body ?? '{}')
  } catch {
    return error(400, 'Invalid JSON body')
  }

  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = body
  if (!orderId || !paymentId || !signature) {
    return error(400, 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required')
  }

  const purchasesTable = process.env.PURCHASES_TABLE_NAME
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!purchasesTable || !webhookSecret) {
    return error(500, 'Server is not configured')
  }

  /* 1. Find the purchase by Razorpay order id. */
  const out = await docClient.send(
    new QueryCommand({
      TableName: purchasesTable,
      IndexName: 'razorpayOrderId-index',
      KeyConditionExpression: 'razorpayOrderId = :oid',
      ExpressionAttributeValues: { ':oid': orderId },
      Limit: 1,
    }),
  )
  const purchase = out.Items?.[0]
  if (!purchase) {
    return error(404, 'Purchase not found for this order')
  }
  if (purchase.userId !== userId) {
    return error(403, 'This purchase does not belong to you')
  }
  if (purchase.status === 'paid') {
    return success({ message: 'Purchase already paid', purchaseId: purchase.purchaseId, status: 'paid' })
  }

  /* 2. Verify the Razorpay payment signature. */
  const valid = verifyPaymentSignature(orderId, paymentId, signature, webhookSecret)
  if (!valid) {
    return error(400, 'Invalid payment signature')
  }

  /* 3. Mark the purchase as paid. */
  const now = new Date().toISOString()
  const sets: string[] = ['#s = :s', 'razorpayPaymentId = :pid', 'updatedAt = :now']
  const names: Record<string, string> = { '#s': 'status' }
  const values: Record<string, any> = { ':s': 'paid', ':pid': paymentId, ':now': now }

  await docClient.send(
    new UpdateCommand({
      TableName: purchasesTable,
      Key: { purchaseId: purchase.purchaseId },
      UpdateExpression: `SET ${sets.join(', ')}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
    }),
  )

  return success({
    message: 'Payment verified successfully',
    purchaseId: purchase.purchaseId,
    itemId: purchase.itemId,
    amount: purchase.amount,
    status: 'paid',
  })
}
