import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb'

export const dynamoDbClient = new DynamoDBClient({
  region: process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? 'us-east-1',
})

export const docClient = DynamoDBDocumentClient.from(dynamoDbClient, {
  marshallOptions: { removeUndefinedValues: true },
})

// ============================================================================
// Single table design — BackendTable
// One table for all entities (users, items, purchases) with key-prefix
// entity types and two GSIs for the cross-entity access patterns.
//
// Entities:
//   USER     pk=USER#<userId>    sk=PROFILE
//   ITEM     pk=ITEM#<itemId>    sk=ITEM                 gs1pk=CATALOG  gs1sk=itemId
//   PURCHASE pk=PURCHASE#<id>    sk=USER#<userId>        gs1pk=USER#<uid> gs1sk=PURCHASE#<id>  gs2pk=ORDER#<orderId> gs2sk=<id>
//
// Access patterns supported:
//   - Get/update user profile            : GetItem/UpdateItem pk=USER#<uid>, sk=PROFILE
//   - Get item by id                     : GetItem pk=ITEM#<id>, sk=ITEM
//   - List all items (optional category) : Query gs1pk=CATALOG [+ filter category]
//   - Get purchase by id                 : GetItem pk=PURCHASE#<id>, sk=USER#<uid>
//   - List purchases for a user          : Query gs1pk=USER#<uid>, sk begins_with PURCHASE#
//   - Find purchase by razorpay order id : Query gs2pk=ORDER#<orderId>
// ============================================================================

export const TABLE_NAME = process.env.BACKEND_TABLE_NAME

// --- key builders ---
export const pkUser = (userId: string) => `USER#${userId}`
export const skProfile = 'PROFILE'

export const pkItem = (itemId: string) => `ITEM#${itemId}`
export const skItem = 'ITEM'
export const gs1pkCatalog = 'CATALOG'

export const pkPurchase = (purchaseId: string) => `PURCHASE#${purchaseId}`
export const skPurchaseUser = (userId: string) => `USER#${userId}`
export const gs1pkPurchasesByUser = (userId: string) => `USER#${userId}`
export const gs1skPurchase = (purchaseId: string) => `PURCHASE#${purchaseId}`
export const gs2pkPurchaseByOrder = (razorpayOrderId: string) => `ORDER#${razorpayOrderId}`
export const gs2skPurchase = (purchaseId: string) => purchaseId
