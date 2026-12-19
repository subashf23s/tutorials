name: sam-deploy
description: >
  Deploys the aws-sam-backend SAM stack (guided first time, plain after).
  Captures stack outputs and records them in `.claude/memory/deployment-state.md`.
args:
  - name: guided
    type: boolean
    description: Run `sam deploy --guided` (first deploy) vs plain deploy.
    default: false