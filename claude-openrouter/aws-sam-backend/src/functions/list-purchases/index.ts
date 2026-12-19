import type { APIGatewayProxyEvent } from 'aws-lambda'
import { QueryCommand } from '@aws-sdk/lib-dynamodb'
import { docClient } from '../../lib/dynamodb'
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
      TableName: process.env.PURCHASES_TABLE_NAME,
      IndexName: 'userId-index',
      KeyConditionExpression: 'userId = :uid',
      ExpressionAttributeValues: { ':uid': userId },
      ScanIndexForward: false, // newest first
    }),
  )

  return success({
    purchases: out.Items ?? [],
    count: out.Items?.length ?? 0,
  })
}
