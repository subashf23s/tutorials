import type { APIGatewayProxyEvent } from 'aws-lambda'
import { GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, pkItem, skItem, gs1pkCatalog, TABLE_NAME } from '../../lib/dynamodb'
import { error, optionsResponse, success } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'GET') return error(405, 'Method not allowed')

  const tableName = TABLE_NAME
  if (!tableName) {
    return error(500, 'Server is not configured')
  }

  const itemId = event.pathParameters?.itemId

  if (itemId) {
    const out = await docClient.send(
      new GetCommand({
        TableName: tableName,
        Key: { pk: pkItem(itemId), sk: skItem },
      }),
    )
    if (!out.Item) {
      return error(404, 'Item not found')
    }
    return success({ item: out.Item })
  }

  /* List all items via the gs1 index (gs1pk=CATALOG for every item). */
  const expressionValues: Record<string, any> = { ':gpk': gs1pkCatalog }
  let filterExpression: string | undefined

  const category = event.queryStringParameters?.category
  if (category) {
    filterExpression = 'category = :cat'
    expressionValues[':cat'] = category
  }

  const out = await docClient.send(
    new QueryCommand({
      TableName: tableName,
      IndexName: 'gs1',
      KeyConditionExpression: 'gs1pk = :gpk',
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
