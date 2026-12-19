import type { APIGatewayProxyEvent } from 'aws-lambda'
import { ScanCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { docClient } from '../../lib/dynamodb'
import { error, optionsResponse, success } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'GET') return error(405, 'Method not allowed')

  const itemsTable = process.env.ITEMS_TABLE_NAME
  if (!itemsTable) {
    return error(500, 'Server is not configured')
  }

  const itemId = event.pathParameters?.itemId

  if (itemId) {
    const out = await docClient.send(
      new GetCommand({ TableName: itemsTable, Key: { itemId } }),
    )
    if (!out.Item) {
      return error(404, 'Item not found')
    }
    return success({ item: out.Item })
  }

  const expressionNames: Record<string, string> = {}
  const expressionValues: Record<string, any> = {}
  let filterExpression: string | undefined

  const category = event.queryStringParameters?.category
  if (category) {
    filterExpression = 'category = :cat'
    expressionValues[':cat'] = category
  }

  const out = await docClient.send(
    new ScanCommand({
      TableName: itemsTable,
      Limit: 50,
      ...(filterExpression
        ? {
            FilterExpression: filterExpression,
            ExpressionAttributeValues: expressionValues,
          }
        : {}),
    }),
  )

  return success({
    items: out.Items ?? [],
    count: out.Items?.length ?? 0,
  })
}
