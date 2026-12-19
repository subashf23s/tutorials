import type { APIGatewayProxyEvent } from 'aws-lambda'
import { UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { docClient, pkUser, skProfile, TABLE_NAME } from '../../lib/dynamodb'
import { error, optionsResponse, success, getUserId } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'PUT') return error(405, 'Method not allowed')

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

  const { name, phone, address } = body

  const updates: string[] = []
  const values: Record<string, any> = { ':now': new Date().toISOString() }
  if (name !== undefined) {
    updates.push('name = :name')
    values[':name'] = name
  }
  if (phone !== undefined) {
    updates.push('phone = :phone')
    values[':phone'] = phone
  }
  if (address !== undefined) {
    updates.push('address = :address')
    values[':address'] = address
  }
  if (updates.length === 0) {
    return error(400, 'No fields to update (name, phone, address)')
  }

  const result = await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { pk: pkUser(userId), sk: skProfile },
      UpdateExpression: `SET updatedAt = :now, ${updates.join(', ')}`,
      ExpressionAttributeValues: values,
      ReturnValues: 'ALL_NEW',
    }),
  )

  return success({
    message: 'Profile updated',
    user: result.Attributes,
  })
}
