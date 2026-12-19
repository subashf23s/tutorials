---
name: deployment-state
description: Current deployment state of aws-sam-backend
metadata:
  node_type: memory
  type: project
  originSessionId: e640729f-8627-45a4-a3df-cefa9ffc3c13
  modified: 2026-12-19T07:38:44.461Z
---

Deployment state (2026-12-19): NOT DEPLOYED.

- `sam deploy --guided` has not been run.
- No stack outputs captured yet (ApiUrl, UserPoolId, UserPoolClientId,
  ItemsTableName, PurchasesTableName, UsersTableName).
- No items seeded into DynamoDB.
- Razorpay test keys + webhook secret not yet supplied.

Next actions (in order):
1. Run `sam deploy --guided` with stack name, S3 artifact bucket, Environment
   (dev/staging/prod), RazorpayKeyId, RazorpayKeySecret, RazorpayWebhookSecret;
   confirm CAPABILITY_IAM.
2. Capture stack outputs; register Razorpay webhook at
   <ApiUrl>/webhooks/razorpay (events: payment.captured, payment.failed).
3. If webhook secret was missing at deploy, update the parameter and redeploy.
4. `ITEMS_TABLE_NAME=<table> npm run seed`.
5. Test end-to-end: signup → ID token → create purchase → verify → list
   purchases.

**Why:** Tracks what remains before the backend is live, so corrections from
the user can be applied and state updated here.
**How to apply:** Update this memory file after each deploy step completes;
link to stack-output values when captured.
