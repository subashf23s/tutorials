import type { APIGatewayProxyEvent } from 'aws-lambda'
import { QueryCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, gs1pkPurchasesByUser, TABLE_NAME } from '../../lib/dynamodb'
import { error, optionsResponse, success, getUserId } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'GET') return error(405, 'Method not allowed')

  const userId = getUserId(event)
  if (!userId) {
    return error(401, 'Unauthorized')
  }

  const out = await docClient.send(
    new QueryCommand({
      TableName: TABLE_NAME,
      IndexName: 'gs1',
      KeyConditionExpression: 'gs1pk = :uid AND begins_with(gs1sk, :prefix)',
      ExpressionAttributeValues: {
        ':uid': gs1pkPurchasesByUser(userId),
        ':prefix': 'PURCHASE#',
      },
      ScanIndexForward: false, // newest first
    }),
  )

  return success({
    purchases: out.Items ?? [],
    count: out.Items?.length ?? 0,
  })
}
