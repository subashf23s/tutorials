---
name: razorpay-test-account
description: Razorpay test account setup notes for the backend
metadata:
  node_type: memory
  type: reference
  originSessionId: e640729f-8627-45a4-a3df-cefa9ffc3c13
  modified: 2026-12-19T07:38:44.379Z
---

Razorpay integration for aws-sam-backend uses test-mode keys.

Required SAM parameters (NoEcho, never hardcode):
- RazorpayKeyId — test key id from Razorpay dashboard (format: rzp_test_...)
- RazorpayKeySecret — test key secret
- RazorpayWebhookSecret — webhook endpoint secret

Webhook endpoint to register in Razorpay dashboard:
- URL: <ApiUrl>/webhooks/razorpay (ApiUrl is a stack output after deploy)
- Events: payment.captured, payment.failed

Verification logic (already implemented):
- create-purchase: creates a Razorpay order, saves a `created` purchase
  record, returns orderId/amount/keyId to the client.
- verify-purchase: verifies HMAC signature
  `HMAC_SHA256(order_id|payment_id, key_secret)` before marking `paid`.
- razorpay-webhook: verifies `HMAC_SHA256(rawBody, webhookSecret)` from the
  `X-Razorpay-Signature` header and updates purchase status to `paid`/`failed`.

Status (2026-12-19): keys and webhook not yet configured; first deploy
pending.

**Why:** Keeps Razorpay credential handling and webhook registration steps
documented so deployment doesn't lose the webhook secret.
**How to apply:** During `sam deploy --guided`, supply the three Razorpay
parameters; after deploy, register the webhook URL in Razorpay and redeploy
if the webhook secret was missing.
