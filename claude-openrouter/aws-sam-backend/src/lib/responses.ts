import type { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda'

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'Content-Type, X-Amz-Date, Authorization, X-Api-Key, X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
}

export function success(
  data: unknown,
  init: Partial<APIGatewayProxyResult> = {},
): APIGatewayProxyResult {
  return {
    statusCode: init.statusCode ?? 200,
    headers: { ...CORS_HEADERS, ...(init.headers ?? {}) },
    body: JSON.stringify(data),
    ...init,
  }
}

export function error(
  statusCode: number,
  message: string,
  detail?: unknown,
): APIGatewayProxyResult {
  return {
    statusCode,
    headers: CORS_HEADERS,
    body: JSON.stringify({
      message,
      ...(detail !== undefined ? { error: String(detail) } : {}),
    }),
  }
}

export function optionsResponse(): APIGatewayProxyResult {
  return {
    statusCode: 204,
    headers: CORS_HEADERS,
    body: '',
  }
}

/* Extract the authenticated user's Cognito sub from the API Gateway JWT context. */
export function getUserId(event: APIGatewayProxyEvent): string | null {
  const authorizer = (event.requestContext as any).authorizer
  const claims = authorizer?.claims ?? authorizer?.jwt?.claims
  return claims?.['sub'] ?? null
}
