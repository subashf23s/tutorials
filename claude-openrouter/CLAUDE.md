# claude-openrouter

Repo for tutorials and sample projects. Contains:

- `aws-sam-backend/` — AWS SAM + TypeScript backend API (Node.js 24).
- `frontend/` — Next.js 16 + Tailwind CSS frontend with a `cacheComponent` for request-memoized data fetching.
  - Auth: Amazon Cognito User Pools (email as username).
  - Storage: DynamoDB (`users`, `items`, `purchases`; pay-per-request).
  - Payments: Razorpay test-mode orders + HMAC signature verification + webhooks.
  - API: API Gateway REST API + Lambda functions.

## aws-sam-backend — commands (run from `aws-sam-backend/`)

| Goal | Command |
|------|---------|
| Install deps | `npm install` |
| Type-check all functions | `npm run typecheck` |
| Bundle Lambdas | `npm run build` |
| Seed demo items | `BACKEND_TABLE_NAME=<table> npm run seed` |
| Deploy (guided, first time) | `npm run deploy` → `sam deploy --guided --template-file template.yaml --capabilities CAPABILITY_IAM` |
| Deploy (subsequent) | `sam deploy --template-file template.yaml --capabilities CAPABILITY_IAM` |
| Local invoke | `sam logical-id -e events/<name>.json` |

## Key files

- `template.yaml` — SAM template (Cognito, DynamoDB, API Gateway, 7 Lambdas, IAM role).
- `build.mjs` — esbuild bundler; outputs `.aws-sam/build/<FunctionName>/index.js`.
- `src/lib/responses.ts` — CORS, success/error/options helpers, `getUserId()`.
- `src/lib/dynamodb.ts` — `docClient` + `dynamoDbClient`.
- `src/lib/cognito.ts` — `cognito` CognitoIdentityProviderClient.
- `src/lib/razorpay.ts` — `createOrder`, `verifyPaymentSignature`, `verifyWebhookSignature`.
- `src/functions/*/index.ts` — one Lambda per folder: signup, update-profile, list-items, create-purchase, verify-purchase, list-purchases, razorpay-webhook.
- `events/*.json` — sample API Gateway events for `sam local invoke`.
- `README.md` — full deploy + test walkthrough (cURL examples included).

## Agent conventions

- Before writing code, read `template.yaml` + `README.md` to match existing patterns.
- Each function folder needs its own `tsconfig.json` (extends nothing; references `../../lib/**`).
- Bundled output goes to `.aws-sam/build/` (gitignored).
- Secrets (Razorpay key id/secret, webhook secret) are SAM `NoEcho` parameters; never hardcode them.
- `crypto` is external in builds (Node.js 24 runtime provides it).
- DynamoDB: always try single table design — prefer one table with entity types + GSIs over multiple tables; only split tables when access patterns truly require it.

## Project memory

Project memory lives in `.claude/memory/`. Read
`.claude/memory/aws-sam-backend-project.md` first when resuming work on the
backend; it records the layout, commands, agents, skills, and current state.
Update `.claude/memory/deployment-state.md` after each deploy step and
`.claude/memory/razorpay-test-account.md` when Razorpay credentials or
webhook registration change.

## Pending work

- First `sam deploy --guided` has not been run yet (needs AWS credentials + Razorpay test keys).
- No items seeded yet.
