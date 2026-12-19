import type { APIGatewayProxyEvent } from 'aws-lambda'
import {
  AdminCreateUserCommand,
  AdminSetUserPasswordCommand,
  AdminGetUserCommand,
} from '@aws-sdk/client-cognito-identity-provider'
import { cognito } from '../../lib/cognito'
import { docClient, pkUser, skProfile, TABLE_NAME } from '../../lib/dynamodb'
import { PutCommand } from '@aws-sdk/lib-dynamodb'
import { error, optionsResponse, success } from '../../lib/responses'

export const handler = async (event: APIGatewayProxyEvent) => {
  if (event.httpMethod === 'OPTIONS') return optionsResponse()
  if (event.httpMethod !== 'POST') return error(405, 'Method not allowed')

  let body: any
  try {
    body = JSON.parse(event.body ?? '{}')
  } catch {
    return error(400, 'Invalid JSON body')
  }

  const { email, password, name } = body
  if (!email || !password) {
    return error(400, 'email and password are required')
  }
  if (typeof password !== 'string' || password.length < 8) {
    return error(400, 'Password must be at least 8 characters')
  }

  const userPoolId = process.env.COGNITO_USER_POOL_ID
  const tableName = TABLE_NAME
  if (!userPoolId || !tableName) {
    return error(500, 'Server is not configured')
  }

  try {
    /* 1. Create the user in Cognito (email is the username, auto-verified). */
    await cognito.send(
      new AdminCreateUserCommand({
        UserPoolId: userPoolId,
        Username: email,
        UserAttributes: [
          { Name: 'email', Value: email },
          { Name: 'email_verified', Value: 'true' },
          ...(name ? [{ Name: 'given_name', Value: name }] : []),
        ],
        MessageAction: 'SUPPRESS', // we set a permanent password in the next step
      }),
    )

    /* 2. Set a permanent password so the user can sign in immediately. */
    await cognito.send(
      new AdminSetUserPasswordCommand({
        UserPoolId: userPoolId,
        Username: email,
        Password: password,
        Permanent: true,
      }),
    )

    /* 3. Read the Cognito `sub` and create the DynamoDB profile record (single table). */
    const me = await cognito.send(
      new AdminGetUserCommand({ UserPoolId: userPoolId, Username: email }),
    )
    const userId =
      me.UserAttributes?.find((attr) => attr.Name === 'sub')?.Value ?? email

    const now = new Date().toISOString()
    await docClient.send(
      new PutCommand({
        TableName: tableName,
        Item: {
          pk: pkUser(userId),
          sk: skProfile,
          entity: 'USER',
          userId,
          email,
          name: name ?? '',
          phone: '',
          address: '',
          createdAt: now,
          updatedAt: now,
        },
      }),
    )

    return success(
      {
        userId,
        email,
        message:
          'Account created. You can now sign in with your email and password.',
      },
      { statusCode: 201 },
    )
  } catch (err: any) {
    if (
      err?.name === 'UsernameExistsException' ||
      err?.code === 'UsernameExistsException'
    ) {
      return error(409, 'An account with this email already exists')
    }
    return error(500, 'Signup failed', err?.message ?? err)
  }
}
