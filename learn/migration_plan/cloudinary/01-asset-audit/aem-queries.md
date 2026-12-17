# 01-asset-audit / AEM Query Builder queries

Copy each block into AEM Query Builder Debugger: `/libs/cq/search/content/querydebug.html`
Set `p.limit=0` for counts; use `p.limit=1000` + `p.hits=full` for sample asset paths.

## Q1 — Total asset count
```
path=/content/dam
type=dam:Asset
p.limit=0
```

## Q2 — Images (by mime type containing 'image')
```
path=/content/dam
type=dam:Asset
group.p.or=true
group.1_property=jcr:content/metadata/dam:mtime
group.1_property.value=image*
group.2_property=jcr:content/jcr:mimeType
group.2_property.value=image*
p.limit=0
```

## Q3 — Videos (by mime type containing 'video')
```
path=/content/dam
type=dam:Asset
group.p.or=true
group.1_property=jcr:content/metadata/dam:mtime
group.1_property.value=video*
group.2_property=jcr:content/jcr:mimeType
group.2_property.value=video*
p.limit=0
```

## Q4 — Oversized files (>100 MB = 104,857,600 bytes)
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:size
property.operation=greaterThan
property.value=104857600
p.limit=0
```

## Q5 — Activated / published assets
```
path=/content/dam
type=dam:Asset
property=cq:lastReplicated
property.operation=exists
p.limit=0
```

## Q6 — Draft / unpublished assets (exclude from migration)
```
path=/content/dam
type=dam:Asset
property=cq:lastReplicated
property.operation=not
p.limit=0
```

## Q7 — Assets with thumbnail renditions (bloat to skip in extraction)
```
path=/content/dam
type=dam:Asset
property=jcr:content/renditions/cq5dam.thumbnail.319.319.png
property.operation=exists
p.limit=0
```

## Q8 — Sample asset paths for Q4 (oversized) — first 50 with metadata
```
path=/content/dam
type=dam:Asset
property=jcr:content/metadata/dam:size
property.operation=greaterThan
property.value=104857600
p.limit=50
p.hits=full
```

## Notes

- Property names vary by AEM version. If `dam:size` / `dam:mtime` return zero results, inspect a sample asset node at `/crx/de/index.jsp#/content/dam/<sample>` and substitute the actual property names (common alternatives: `jcr:content/jcr:mimeType`, `jcr:content/jcr:data/jcr:size`, `dam:size`).
- For AEM as a Cloud Service, prefer the Asset Report API or Asset Indexing over Query Builder for 2.1M assets; Query Builder timeouts on very large result sets.
- Export results to CSV for the dedupe pass and storage rollup.
