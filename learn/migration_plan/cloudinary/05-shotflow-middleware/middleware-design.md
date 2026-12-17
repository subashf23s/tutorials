# 05 — Upstream Decoupling & ShotFlow Middleware Design

**Objective:** Build automated extraction jobs that pull **only original master files** (skip AEM thumbnail/rendition bloat) and metadata CSVs from AEM into cloud staging storage (S3 / Azure), then hand off to Cloudinary ingestion.

## 5.1 Architecture overview

```
AEM Author/Publish
  │
  ├─ ShotFlow Extractor (Python/Java)
  │   ├─ Query AEM for activated assets (audit-eligible set)
  │   ├─ Stream jcr:content/data (original master only)
  │   ├─ SKIP jcr:content/renditions/* (thumbnails, cq5dam.*)
  │   ├─ Emit metadata CSV per batch (P360 + AEM fields per mapping matrix)
  │   └─ Write manifest + checksums
  │
  ▼
Cloud Staging (S3 / Azure Blob)
  ├─ staging/originals/{year}/{month}/{day}/{asset-id}.{ext}
  ├─ staging/metadata/{batch-id}/assets.csv
  ├─ staging/manifests/{batch-id}/manifest.json
  └─ staging/rejects/{batch-id}/rejected.csv
  │
  ▼
Cloudinary Ingestion (API / Upload)
  ├─ Upload originals to Cloudinary folders per taxonomy
  ├─ Apply context + tags from metadata CSV
  └─ Report success/failure per asset
```

## 5.2 Extraction job design

### Input scope (from 01-asset-audit)
Only assets that pass all filters:
- `type = dam:Asset`
- `cq:lastReplicated` exists (activated/published)
- Not in duplicate drop-list (keep master path only)
- Size ≤ 100 MB (oversized flagged for review, not silently dropped)
- Exclude `jcr:content/renditions/*` — stream `jcr:content/jcr:data` / `jcr:content/data` only

### Extraction pseudocode

```
FOR each asset in AEM query (activated, non-duplicate, ≤100MB):
  asset_id = asset.jcr:uuid
  original_path = asset.jcr:content/jcr:data      # the binary
  renditions_path = asset.jcr:content/renditions   # SKIP this entire subtree
  
  # 1. Stream original master bytes
  stream = AEM.getAssetBinary(asset.path + "/jcr:content/jcr:data")
  size = stream.length
  
  # 2. Collect metadata (per 02-metadata-mapping matrix)
  metadata = {
    title: asset.jcr:title,
    sku: p360.lookup(asset_id).sku,
    campaign: p360.lookup(asset_id).campaign,
    rights_expiry: p360.lookup(asset_id).rights_expiry,
    region: ..., category: ..., color: ...,
    file_size_bytes: size,
    width_px: asset.dam:width,
    height_px: asset.dam:height,
    mime_type: asset.jcr:mimeType,
    aem_path: asset.path,
    created_at: asset.dam:created,
    modified_at: asset.dam:lastModified
  }
  
  # 3. Write to staging
  staging/originals/{yyyy}/{mm}/{dd}/{asset_id}.{ext}   <- stream bytes
  staging/metadata/batch-{id}/assets.csv                 <- append metadata row
  staging/manifests/batch-{id}/manifest.json             <- asset_id, sha256, size, status
  
  # 4. Checkpoint
  checkpoint.last_processed = asset.jcr:uuid
```

### Skip-list (thumbnail/rendition bloat)
Never extract:
- `jcr:content/renditions/cq5dam.thumbnail.*`
- `jcr:content/renditions/cq5dam.web.*`
- `jcr:content/renditions/cq5dam.preview.*`
- Any child node under `jcr:content/renditions/`

Extract only:
- `jcr:content/jcr:data` (AEM 6.5) or `jcr:content/data` (depending on version)

## 5.3 Metadata CSV export format

One row per asset, per batch. Columns align to `02-metadata-mapping/metadata-mapping-matrix.csv`:

```
asset_id,public_id,title,description,original_filename,creator,copyright,license_type,
rights_expiry,keywords,sku,campaign,region,category,color,product_name,gtin,
file_size_bytes,width_px,height_px,mime_type,created_at,modified_at,
source_system,aem_activation_state,aem_path,price,currency,folder_path,tags
```

Example row:
```
a7b3c9d2,regional/na/campaigns/summer_2026_na/hero-banner,Summer 2026 Hero Banner,
Hero image for Q3 launch,summer-hero-1920x1080.jpg,Jane Doe,"© 2026 BrandCo",Rights Managed,
2027-06-30,summer hero banner,ABC-12345-SUM,SUMMER_2026_NA,na,footwear,solar_red,
UltraBoost Running Shoe,0123456789012,2457600,1920,1080,image/jpeg,
2026-01-15,2026-11-20,AEM,activated,/content/dam/regional/na/campaigns/summer_2026_na/hero-banner,
129.99,USD,regional/na/campaigns/summer_2026_na,"region:na,campaign:summer_2026_na,category:footwear,usage:hero,asset-type:image,orientation:landscape,rights:active"
```

## 5.4 Staging landing zone (S3 or Azure Blob)

### S3 layout
```
s3://shotflow-staging-{region}/
├── originals/
│   ├── 2026/12/17/a7b3c9d2/hero-banner.jpg
│   └── 2026/12/17/a7b3c9d3/product-shot.png
├── metadata/
│   └── batch-20261217-001/
│       └── assets.csv
├── manifests/
│   └── batch-20261217-001/
│       └── manifest.json
└── rejects/
    └── batch-20261217-001/
        └── rejected.csv
```

### Azure Blob layout
```
https://shotflowstaging.blob.core.windows.net/
├── originals/2026/12/17/{asset-id}/{file}
├── metadata/batch-{id}/assets.csv
├── manifests/batch-{id}/manifest.json
└── rejects/batch-{id}/rejected.csv
```

**Manifest schema:**
```json
{
  "batch_id": "batch-20261217-001",
  "created_at": "2026-12-17T08:00:00Z",
  "asset_count": 10000,
  "total_bytes": 52428800000,
  "assets": [
    {
      "asset_id": "a7b3c9d2",
      "public_id": "regional/na/campaigns/summer_2026_na/hero-banner",
      "sha256": "e3b0c442...",
      "size_bytes": 2457600,
      "mime_type": "image/jpeg",
      "status": "staged",
      "cloudinary_uploaded": false
    }
  ]
}
```

## 5.5 Orchestration & idempotency

### Checkpointing
- Store `last_processed_asset_id` + `batch_id` in a durable store (DynamoDB, Azure Table, or a file in staging).
- On restart, resume after the checkpoint; re-query only assets modified after `last_run_at`.
- Use `dam:lastModified` as the incremental watermark.

### Idempotency
- Asset key = `jcr:uuid` + `dam:lastModified` (re-extract if modified since last migration).
- Cloudinary upload: use `public_id` as deterministic key; re-upload with `overwrite=false` to avoid duplicates, or `invalidate` on change.

### Retry & alerting
- Retry failed uploads 3× with exponential backoff.
- Dead-letter queue: assets failing after 3 retries go to `staging/rejects/{batch}/rejected.csv` with error reason.
- Alert on: batch completion, failure rate > 1%, oversized assets skipped, duplicates found.

### Scheduler options
| Orchestrator | Fit |
|--------------|-----|
| Apache Airflow | DAG: extract → validate → upload → notify; good for 2.1M asset backfills |
| Azure Data Factory | Native Azure Blob + Copy activity; if staging is Azure |
| AWS Lambda + Step Functions | Serverless per-batch; S3 event-triggered |
| Cloud Functions / Container Jobs | Simple cron-driven extraction |

## 5.6 ShotFlow pipeline (example Python skeleton)

See `05-shotflow-middleware/shotflow-extractor.py` for the runnable skeleton.

## 5.7 Cutover sequence

1. Run 01-asset-audit → get `migrate_eligible` set.
2. Lock 02-metadata-mapping → generate CSV headers.
3. Run ShotFlow extractor in dry-run mode → validate counts match audit.
4. Extract Batch 1 to staging → verify manifest checksums.
5. Ingest Batch 1 to Cloudinary → verify asset counts + tags + context.
6. Enable Tier-2 CDN edge rewrites for matching consumers.
7. Release Tier-1 app updates per consumer-tier-matrix priority order.
8. Monitor 48h; flip Scene7 origin to read-only; decommission after validation window.
