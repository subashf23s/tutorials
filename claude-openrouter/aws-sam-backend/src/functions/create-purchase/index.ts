import type { APIGatewayProxyEvent } from 'aws-lambda'
import { randomUUID } from 'crypto'
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import { docClient } from '../../lib/dynamodb'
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

  const itemsTable = process.env.ITEMS_TABLE_NAME
  const purchasesTable = process.env.PURCHASES_TABLE_NAME
  const keyId = process.env.RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET
  if (!itemsTable || !purchasesTable || !keyId || !keySecret) {
    return error(500, 'Server is not configured')
  }

  /* 1. Look up the item. */
  const itemOut = await docClient.send(
    new GetCommand({ TableName: itemsTable, Key: { itemId } }),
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

  /* 3. Save a pending purchase record. */
  const now = new Date().toISOString()
  await docClient.send(
    new PutCommand({
      TableName: purchasesTable,
      Item: {
        purchaseId,
        userId,
        itemId,
        amount,
        currency: 'INR',
        razorpayOrderId: order.id,
        razorpayPaymentId: null,
        status: 'created',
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
