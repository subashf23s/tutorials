name: generate-test-event
description: >
  Generates or updates a sample API Gateway event JSON file under
  aws-sam-backend/events/ for local `sam local invoke` testing of a
  specific Lambda function.
args:
  - name: function
    type: string
    description: Lambda function name (e.g. signup, create-purchase, razorpay-webhook).
    required: true
  - name: body
    type: string
    description: JSON request body to embed in the event.
    default: "{}"