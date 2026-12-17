# 01 — Full Asset & Storage Audit (2.1M / 50 TB)

**Objective:** Get exact counts of images, videos, oversized files (>100 MB), and duplicate files across the 50 TB AEM library so only clean, activated assets migrate.

## 1.1 AEM Query Builder queries

Save these as `.query` files or paste into AEM Query Builder Debugger (`/libs/cq/search/content/querydebug.html`).

### Query A — Total asset count (all types)
```
path=/content/dam
type=dam:Asset
p.limit=0
```

### Query B — Image count (by mime type)
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:mtime
property.operation=exists
1_property=jcr:content/metadata/dam:metadataSchema
1_property.value=/libs/dam/asseteditors/config/images/metadataschema_dam
p.limit=0
```

Alternative, broader image mime match:
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:mtime
property.operation=exists
group.p.or=true
group.1_property=jcr:content/metadata/dam:mtime
group.1_property.value=image/*
group.2_property=jcr:content/metadata/dam:mtime
```

> **Note:** AEM stores mime type under `jcr:content/metadata/dam:mtime` (or `jcr:content/jcr:mimeType` depending on version). Adjust property name to match your AEM 6.5 / AEM as a Cloud Service schema.

### Query C — Video count
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:mtime
property.value=video/*
```

### Query D — Oversized files (>100 MB)
Size is stored in bytes: 100 MB = 104,857,600 bytes.
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:size
property.operation=greaterThan
property.value=104857600
p.limit=0
```

### Query E — Activated / publish-ready assets only
AEM activation flag varies by version. Common patterns:
```
path=/content/dam
type=dam:Asset
property=dam:assetState
property.value=activated
```
Or check `cq:lastReplicated` / `cq:lastReplicatedBy` exists:
```
path=/content/dam
type=dam:Asset
property=cq:lastReplicated
property.operation=exists
```

### Query F — Unpublished / draft assets (to EXCLUDE)
```
path=/content/dam
type=dam:Asset
property=cq:lastReplicated
property.operation=not
```

### Query G — Thumbnail / rendition bloat (skip these in extraction)
```
path=/content/dam
type=dam:Asset
property=jcr:content/renditions/cq5dam.thumbnail.319.319.png
property.operation=exists
```

## 1.2 Duplicate detection plan

Duplicates in AEM usually come from:
- Multi-site copies (same asset in `/content/dam/us` and `/content/dam/eu`)
- Scene7 re-uploads
- Bulk import re-runs

**Recommended approach:** Run a two-pass dedupe report:

**Pass 1 — Filename + size collision (fast, no hash read):**
```
SELECT [jcr:path], [jcr:content/metadata/dam:size], [jcr:content/metadata/dam:originalFileName]
FROM [dam:Asset]
```
Group by `originalFileName + size`; groups with count > 1 are candidate duplicates.

**Pass 2 — Content hash (MD5/ETag on `jcr:content/data`) for confirmed dupes:**
Only hash assets that passed Pass 1, to avoid reading 50 TB twice.

Output columns: `asset_id, path, original_file_name, size_bytes, mime_type, md5_hash, is_duplicate, master_path_to_keep`

## 1.3 Storage rollup (aggregated)

Run against AEM Asset Report API or via a Groovy/console script that walks `/content/dam` and sums `jcr:content/metadata/dam:size`:

| Breakdown | Metric |
|-----------|--------|
| By mime type (image/video/other) | count, total GB |
| By top-level folder | count, total GB |
| By activation state | activated vs draft count |
| Oversized (>100 MB) | count, total GB, largest files |
| Duplicates | candidate count, reclaimable GB |
| Thumbnails/renditions | bloat GB to skip |

Target output: `audit-summary.json`

```json
{
  "run_date": "2026-12-17T00:00:00Z",
  "total_assets": 2100000,
  "total_size_tb": 50.0,
  "by_mime": {
    "image": {"count": 1800000, "gb": 32000},
    "video": {"count": 250000, "gb": 16000},
    "other": {"count": 50000, "gb": 2000}
  },
  "oversized_over_100mb": {"count": 12000, "gb": 4500},
  "duplicates_candidates": {"count": 85000, "reclaimable_gb": 3200},
  "activated_only": {"count": 1650000, "gb": 41000},
  "migrate_eligible": {"count": 1500000, "gb": 37000}
}
```

## 1.4 Audit runbook

1. Export Query A–G results to CSV/JSON.
2. Run Pass 1 dedupe; export collisions.
3. Run Pass 2 hash on collisions only.
4. Merge into `audit-summary.json`.
5. Review `migrate_eligible` count — this is your Cloudinary ingestion quota input.
6. Sign off: "Only activated, non-duplicate, ≤100 MB originals migrate."
