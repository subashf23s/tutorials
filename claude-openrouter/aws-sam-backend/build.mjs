import esbuild from 'esbuild'
import fs from 'node:fs'

const ROOT = process.cwd()
const OUT = `${ROOT}/.aws-sam/build`

const FUNCTIONS = [
  { name: 'SignupFunction', entry: 'src/functions/signup/index.ts' },
  { name: 'UpdateProfileFunction', entry: 'src/functions/update-profile/index.ts' },
  { name: 'ListItemsFunction', entry: 'src/functions/list-items/index.ts' },
  { name: 'CreatePurchaseFunction', entry: 'src/functions/create-purchase/index.ts' },
  { name: 'VerifyPurchaseFunction', entry: 'src/functions/verify-purchase/index.ts' },
  { name: 'ListPurchasesFunction', entry: 'src/functions/list-purchases/index.ts' },
  { name: 'RazorpayWebhookFunction', entry: 'src/functions/razorpay-webhook/index.ts' },
]

;(async () => {
  fs.rmSync(OUT, { recursive: true, force: true })
  fs.mkdirSync(OUT, { recursive: true })

  for (const fn of FUNCTIONS) {
    const dir = `${OUT}/${fn.name}`
    fs.mkdirSync(dir, { recursive: true })

    await esbuild.build({
      entryPoints: [`${ROOT}/${fn.entry}`],
      bundle: true,
      minify: true,
      target: 'node24',
      platform: 'node',
      format: 'cjs',
      // Node.js 24 runtime provides `crypto` natively; keep it external.
      external: ['crypto'],
      outfile: `${dir}/index.js`,
      logLevel: 'info',
    })

    console.log(`✓ built ${fn.name} → ${dir}/index.js`)
  }

  console.log(`\nAll functions bundled into ${OUT}/`)
  console.log('Next: sam deploy --guided  (or use the deploy script)')
})()
