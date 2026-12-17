# Cloudinary Migration — Cutover & Validation Summary

**Purpose:** Single-page tie-in across all five workstreams for go-live planning.

## Migration eligibility (from 01-asset-audit)

| Criterion | Decision |
|-----------|----------|
| Activated assets only | Yes — `cq:lastReplicated` exists |
| Duplicates | Keep master path; drop copies |
| Oversized (>100 MB) | Skip from migration; flag for review |
| Thumbnails / renditions | Skip entirely (ShotFlow binary_node only) |
| Eligible set | `migrate_eligible` count from audit-summary.json |

## Metadata budget (from 02-metadata-mapping)

- 26 fields mapped — well within Cloudinary's 100-field limit
- 24 AEM/P360 source fields → Cloudinary context + tags + structured date
- Noise drop-list: 16 internal AEM system fields excluded
- Rights Expiry → `rights_expiry` context (ISO-8601) + auto `rights:expired` tag when past due

## Taxonomy (from 03-taxonomy)

- Folders: `global/`, `regional/{na|apac|emea|latam}/`, `marketing/`, `archive/`
- Tags: flat `namespace:value` controlled vocabulary (region, campaign, category, color, usage, rights, tier, language)
- Team search presets saved per Global / Regional / Marketing

## Scene7 & downstream (from 04-scene7-audit)

- 42 consumers catalogued: 22 Tier-1 (direct app update) / 20 Tier-2 (CDN edge redirect)
- Scene7 presets mapped 1-to-1 to Cloudinary transformations
- Tier-2 edge rewrite rules drafted for Fastly / Akamai / CloudFront / Azure CDN

## Middleware (from 05-shotflow-middleware)

- ShotFlow extractor: Python skeleton, idempotent, checkpointed, batch-oriented
- Staging: S3/Azure layout `originals/`, `metadata/`, `manifests/`, `rejects/`
- Checkpoint on `jcr:uuid` + `dam:lastModified`; resume-safe
- Dry-run mode available for validation before any write

## Recommended cutover sequence

1. Run audit → confirm `migrate_eligible` count
2. Lock metadata mapping matrix (26 fields)
3. ShotFlow dry-run → validate counts match audit
4. Extract Batch N → verify manifest checksums
5. Ingest to Cloudinary → verify tags, context, folder placement
6. Enable Tier-2 CDN edge rewrites (zero app change)
7. Release Tier-1 app updates in priority order (P0 first)
8. Monitor 48h → flip Scene7 origin read-only → decommission

## Immediate next steps

- [ ] Share AEM Query Builder results (counts per query Q1–Q8) to size Cloudinary tier
- [ ] Confirm P360 field dictionary availability for the mapping matrix
- [ ] Export Scene7 preset list to complete `scene7-preset-inventory.csv`
- [ ] Confirm S3 vs Azure for ShotFlow staging
- [ ] Pick orchestrator (Airflow / ADF / Lambda / container job)
