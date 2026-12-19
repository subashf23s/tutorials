---
name: aws-sam-backend-project
description: AWS SAM TypeScript backend API project facts
metadata:
  node_type: memory
  type: project
  originSessionId: e640729f-8627-45a4-a3df-cefa9ffc3c13
  modified: 2026-12-19T07:38:44.291Z
---

AWS SAM TypeScript backend API located at
`/home/subash/Projects/tutorials/claude-openrouter/aws-sam-backend/`.

Features:
- Auth: Amazon Cognito User Pools (email as username, auto-verified).
- Storage: DynamoDB tables `users`, `items`, `purchases` (pay-per-request;
  purchases has GSIs `userId-index` and `razorpayOrderId-index`).
- Payments: Razorpay test-mode orders + HMAC signature verification +
  webhooks (`payment.captured`, `payment.failed`).
- API: API Gateway REST API + 7 Node.js 20 Lambda functions (bundled with
  esbuild; `crypto` externalized).

Key files:
- `template.yaml` — SAM template (Cognito, DynamoDB, API Gateway, IAM role,
  7 functions).
- `build.mjs` — esbuild bundler → `.aws-sam/build/<FunctionName>/index.js`.
- `src/lib/responses.ts`, `dynamodb.ts`, `cognito.ts`, `razorpay.ts` — shared
  helpers.
- `src/functions/*/index.ts` — signup, update-profile, list-items,
  create-purchase, verify-purchase, list-purchases, razorpay-webhook.
- `events/*.json` — sample API Gateway events for `sam local invoke`.
- `README.md` — deploy + cURL test walkthrough.

Commands (run from aws-sam-backend/):
- `npm install` | `npm run typecheck` | `npm run build` | `npm run seed`
- `sam deploy --guided --template-file template.yaml --capabilities CAPABILITY_IAM`

Status (2026-12-19): deps installed; typecheck + build pass for all 7
functions. First `sam deploy --guided` has NOT been run yet (needs AWS
credentials + Razorpay test keys). No items seeded yet.

Agents: `.claude/agents/sam-backend-developer.md`,
`.claude/agents/sam-deployment-engineer.md`.
Skills: `.claude/skills/sam-deploy.md`,
`.claude/skills/generate-test-event.md`.

**Why:** Central reference so any agent resuming work knows the project
layout, commands, and current state without re-reading every file.
**How to apply:** Read this file first when starting work on the backend;
update it when endpoints, env vars, or deploy state change.
