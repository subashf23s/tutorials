# Cloudinary Migration — Discovery & Architecture Artifacts

**Scope:** 2.1M assets / 50 TB library migrating from AEM + Scene7 into Cloudinary
**Status:** Draft — for review and execution against your AEM/Scene7/P360 environment

## Directory layout

```
01-asset-audit/          # AEM queries, duplicate detection, storage rollup
02-metadata-mapping/     # P360 + AEM → Cloudinary field matrix (≤100 fields)
03-taxonomy/             # Folder hierarchy, flat tag rules, team search presets
04-scene7-audit/         # Scene7 presets, downstream consumer tiers, URL mapping
05-shotflow-middleware/  # Extraction jobs, staging, orchestration
```

## Workstream order (recommended)

1. **01-asset-audit** — Run counts first; results drive Cloudinary tier sizing and middleware batch sizes.
2. **02-metadata-mapping** — Lock the field matrix before any extraction begins.
3. **03-taxonomy** — Folder/tag design informs Cloudinary upload presets and folder permissions.
4. **04-scene7-audit** — Consumer tiering defines the cutover plan (Tier-1 app updates vs Tier-2 CDN redirects).
5. **05-shotflow-middleware** — Build extraction jobs using the audit + mapping outputs as inputs.

> I cannot run live queries against your AEM, Scene7, or P360 instances. These artifacts are templates you execute in your environment. Replace placeholder endpoints, credentials, and IDs before running.
