# AWS SAM TypeScript Backend API

Serverless backend API built with **AWS SAM + TypeScript** on **Node.js 20**.

## What it does

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/signup` | POST | none | Create a Cognito user account + DynamoDB profile |
| `/profile` | PUT | Cognito JWT | Update the signed-in user's profile |
| `/items` | GET | none | List catalog items (`?category=Electronics`) |
| `/items/{itemId}` | GET | none | Get one item |
| `/purchases` | POST | Cognito JWT | Create a Razorpay order + pending purchase record |
| `/purchases/verify` | POST | Cognito JWT | Verify Razorpay payment signature → mark purchase paid |
| `/purchases` | GET | Cognito JWT | List the signed-in user's purchases |
| `/webhooks/razorpay` | POST | none | Razorpay webhook (`payment.captured` / `payment.failed`) |

## Tech stack

- **Auth:** Amazon Cognito User Pools (email as username, auto-verified)
- **Storage:** Amazon DynamoDB (single-table design — `BackendTable` with entity key prefixes + GSIs; pay-per-request)
- **Payments:** Razorpay test-mode orders + HMAC signature verification + webhooks
- **API:** Amazon API Gateway (REST API) + AWS Lambda (Node.js 20)
- **Bundler:** esbuild (one `index.js` per Lambda, no `node_modules` uploads)

## Project layout

```
aws-sam-backend/
├── template.yaml            # SAM template (Cognito, DynamoDB, API Gateway, Lambdas)
├── build.mjs                # esbuild bundler for all Lambda functions
├── package.json             # scripts: build, typecheck, seed, deploy
├── src/lib/                 # shared code (responses, dynamodb, cognito, razorpay)
├── src/functions/*/         # one folder per Lambda (index.ts + tsconfig.json)
├── scripts/seed-items.ts    # seed demo items into the single BackendTable
└── events/                  # sample events for `sam local invoke`
```

## Prerequisites

- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) configured (`aws configure`)
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html)
- Node.js 20+
- A [Razorpay](https://razorpay.com/) test account (dashboard → Settings → API Keys → test mode keys)

## Deploy

```bash
cd aws-sam-backend
npm install
npm run build
sam deploy --guided
```

`sam deploy --guided` will ask for:

1. **Stack name** — e.g. `backend-api-dev`
2. **S3 bucket** — for uploading the packaged SAM artifacts (create one first if you don't have one)
3. **Parameter values:**
   - `Environment` — `dev` (default), `staging`, or `prod`
   - `RazorpayKeyId` — your Razorpay **test** key ID (`rzp_test_...`)
   - `RazorpayKeySecret` — your Razorpay **test** key secret
   - `RazorpayWebhookSecret` — webhook secret from Razorpay dashboard
4. Confirm **IAM capabilities** (`CAPABILITY_IAM`) — the template creates an IAM role

After deploy, note the stack outputs: `ApiUrl`, `UserPoolId`, `UserPoolClientId`, `BackendTableName`.

### Razorpay webhook setup

In the Razorpay dashboard, create a webhook endpoint:

- **URL:** `<ApiUrl>/webhooks/razorpay` (from the `ApiUrl` stack output)
- **Events:** `payment.captured`, `payment.failed`
- Copy the **webhook secret** and redeploy with it as `RazorpayWebhookSecret` if you didn't set it the first time.

Then re-run: `sam deploy` (subsequent deploys don't need `--guided`).

## Seed the catalog

```bash
export BACKEND_TABLE_NAME=<BackendTableName output>
npm run seed
```

This inserts 5 demo items (Wireless Mouse, Mechanical Keyboard, etc.).

## Test the API

### 1. Sign up

```bash
API=<ApiUrl>
curl -X POST "$API/signup" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"Secret123!","name":"You"}'
```

Response includes `userId` (the Cognito `sub`). Sign in with email + password.

### 2. Get an ID token (for protected routes)

Using the AWS CLI:

```bash
aws cognito-idp initiate-auth \
  --user-pool-id <UserPoolId> \
  --client-id <UserPoolClientId> \
  --auth-flow USER_PASSWORD_AUTH \
  --auth-parameters USERNAME=you@example.com,PASSWORD='Secret123!'
```

Copy `AuthenticationResult.IdToken`.

### 3. Protected routes

```bash
TOKEN=<IdToken>

# Update profile
curl -X PUT "$API/profile" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"You Updated","phone":"+919999999999","address":"Bengaluru, India"}'

# Catalog
curl "$API/items"
curl "$API/items/item_1"
curl "$API/items?category=Electronics"

# Create a purchase → creates a Razorpay order
curl -X POST "$API/purchases" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"itemId":"item_1"}'
```

The response returns `orderId`, `amount`, and `keyId`. Complete the payment in your frontend with the Razorpay SDK, then verify:

```bash
curl -X POST "$API/purchases/verify" \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"razorpay_order_id":"<order_id>","razorpay_payment_id":"<payment_id>","razorpay_signature":"<signature>"}'

# Your purchases
curl "$API/purchases" -H "Authorization: $TOKEN"
```

### Local testing with `sam local invoke`

```bash
sam local invoke SignupFunction -e events/signup.json
```

Replace `USER_SUB_REPLACE_ME` / `<ID_TOKEN_FROM_COGNITO>` / webhook signature placeholders in `events/` before invoking locally.

## Security notes

- Razorpay secrets are passed as CloudFormation parameters (`NoEcho`) and stored as Lambda environment variables. For production, move them to **AWS Secrets Manager** or **SSM SecureString** parameters and read them at runtime.
- CORS is set to `AllowOrigin: "*"` — restrict it to your frontend domain in production.
- The backend verifies every Razorpay payment signature (`order_id|payment_id` HMAC with `key_secret`) before marking a purchase paid, and verifies webhook signatures with the webhook secret.
- `email` is the Cognito username and is auto-verified.

## Scripts

| Script | Purpose |
|---|---|
| `npm run build` | Bundle all Lambdas with esbuild into `.aws-sam/build/` |
| `npm run typecheck` | Type-check every function with `tsc --noEmit` |
| `npm run seed` | Seed demo items into DynamoDB (`tsx scripts/seed-items.ts`) |
| `npm run deploy` | `sam deploy --guided` with `CAPABILITY_IAM` |
