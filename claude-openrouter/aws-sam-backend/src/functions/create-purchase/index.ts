import type { APIGatewayProxyEvent } from 'aws-lambda'
import { randomUUID } from 'crypto'
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import {
  docClient,
  pkItem,
  skItem,
  pkPurchase,
  skPurchaseUser,
  gs1pkPurchasesByUser,
  gs1skPurchase,
  gs2pkPurchaseByOrder,
  gs2skPurchase,
  TABLE_NAME,
} from '../../lib/dynamodb'
import { createOrder } from '../../lib/razorpay'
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

  const { itemId } = body
  if (!itemId) {
    return error(400, 'itemId is required')
  }

  const tableName = TABLE_NAME
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!tableName || !keyId || !keySecret) {
    return error(500, 'Server is not configured')
  }

  /* 1. Look up the item. */
  const itemOut = await docClient.send(
    new GetCommand({
      TableName: tableName,
      Key: { pk: pkItem(itemId), sk: skItem },
    }),
  )
  const item = itemOut.Item
  if (!item) {
    return error(404, 'Item not found')
  }
  if (item.stock != null && Number(item.stock) <= 0) {
    return error(400, 'Item is out of stock')
  }

  /* 2. Create a Razorpay order (amount in paise for INR). */
  const purchaseId = `pur_${randomUUID().replace(/-/g, '')}`
  const amount = Math.round(Number(item.price) * 100)
  const receipt = `rcpt_${purchaseId}`

  let order: any
  try {
    order = await createOrder(keyId, keySecret, {
      amount,
      currency: 'INR',
      receipt,
      notes: { purchaseId, userId, itemId },
    })
  } catch (err: any) {
    return error(502, 'Failed to create payment order', err?.message ?? err)
  }

  /* 3. Save a pending purchase record (single table). */
  const now = new Date().toISOString()
  await docClient.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        pk: pkPurchase(purchaseId),
        sk: skPurchaseUser(userId),
        entity: 'PURCHASE',
        purchaseId,
        userId,
        itemId,
        amount,
        currency: 'INR',
        razorpayOrderId: order.id,
        razorpayPaymentId: null,
        status: 'created',
        gs1pk: gs1pkPurchasesByUser(userId),
        gs1sk: gs1skPurchase(purchaseId),
        gs2pk: gs2pkPurchaseByOrder(order.id),
        gs2sk: gs2skPurchase(purchaseId),
        createdAt: now,
        updatedAt: now,
      },
    }),
  )

  return success(
    {
      purchaseId,
      orderId: order.id,
      amount,
      currency: 'INR',
      keyId,
      item: {
        id: item.itemId,
        name: item.name,
        price: item.price,
      },
      message: 'Complete the Razorpay payment, then call POST /purchases/verify',
    },
    { statusCode: 201 },
  )
}
