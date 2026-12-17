# 02 — P360 & AEM Metadata Field Mapping

**Objective:** Map every AEM descriptive label and Informatica P360 product field (SKU, Campaign, Rights Expiry) 1-to-1 into Cloudinary's ≤100 field limit, dropping system noise.

Cloudinary field budget:
- **Context fields:** unlimited key/value pairs (best for SKU, Campaign, Rights Expiry)
- **Structured Metadata:** up to ~100 named fields with types (string, integer, date, enum)
- **Tags:** flat list, good for facets/regions/usage
- **Custom fields / metadata:** via Cloudinary API

## 2.1 Source field inventory

### AEM descriptive labels (dam: namespace)

| AEM property | Description | Example |
|--------------|-------------|---------|
| `dam:Asset` name / `jcr:title` | Display title | "Summer 2026 Hero Banner" |
| `dam:originalFileName` | Original filename | `summer-hero-1920x1080.jpg` |
| `dam:mtime` / `jcr:mimeType` | MIME type | `image/jpeg` |
| `dam:size` | File size (bytes) | `2457600` |
| `dam:width` / `dam:height` | Dimensions | `1920` / `1080` |
| `dc:title` | Dublin Core title | "Summer Campaign Hero" |
| `dc:description` | Description | "Hero image for Q3 summer launch" |
| `dc:creator` | Creator / photographer | "Jane Doe" |
| `dc:rights` | Rights statement | "© 2026 BrandCo" |
| `dam:copyright` | Copyright owner | "BrandCo International" |
| `dam:license` | License type | "Rights Managed" |
| `dam:expiryDate` | Rights expiry | "2027-06-30" |
| `dam:keywords` | AEM tags/keywords | "summer, hero, banner" |
| `dam:created` | Creation date | "2026-01-15" |
| `dam:lastModified` | Last modified | "2026-11-20" |

### Informatica P360 product fields

| P360 field | Description | Example |
|------------|-------------|---------|
| `SKU` | Stock-keeping unit | "ABC-12345-SUM" |
| `Campaign` | Campaign name / ID | "SUMMER_2026_NA" |
| `Rights Expiry` | Rights expiration date | "2027-06-30" |
| `Product Name` | Product display name | "UltraBoost Running Shoe" |
| `Category` | Product category | "Footwear" |
| `Region` | Sales region | "NA" |
| `Color` | Product color | "Solar Red" |
| `Price` | List price | "129.99" |
| `Currency` | Currency code | "USD" |
| `GTIN` | Global trade item number | "0123456789012" |

## 2.2 Cloudinary field mapping matrix (≤100 fields)

| # | Source (AEM) | Source (P360) | Cloudinary target | Field type | Transformation rule | Migrate? |
|---|-------------|---------------|-------------------|------------|---------------------|----------|
| 1 | `jcr:title` / `dc:title` | `Product Name` | `title` | Context | As-is | Yes |
| 2 | `dc:description` | — | `description` | Context | As-is | Yes |
| 3 | `dam:originalFileName` | — | `original_filename` | Context | As-is | Yes |
| 4 | `dc:creator` | — | `creator` | Context | As-is | Yes |
| 5 | `dam:copyright` / `dc:rights` | — | `copyright` | Context | As-is | Yes |
| 6 | `dam:license` | — | `license_type` | Context | As-is | Yes |
| 7 | `dam:expiryDate` | `Rights Expiry` | `rights_expiry` | Context / Structured date | ISO-8601 `YYYY-MM-DD` | Yes |
| 8 | `dam:keywords` / AEM tags | — | `keywords` | Tags | Comma-split into flat tags | Yes |
| 9 | — | `SKU` | `sku` | Context | Uppercase, trim | Yes |
| 10 | — | `Campaign` | `campaign` | Context / Tag | As-is + tag `campaign:<value>` | Yes |
| 11 | — | `Region` | `region` | Context + Tag | Tag `region:<value>` | Yes |
| 12 | — | `Category` | `category` | Context + Tag | Tag `category:<value>` | Yes |
| 13 | — | `Color` | `color` | Context + Tag | Tag `color:<value>` | Yes |
| 14 | — | `Product Name` | `product_name` | Context | As-is | Yes |
| 15 | — | `GTIN` | `gtin` | Context | As-is | Yes |
| 16 | `dam:size` | — | `file_size_bytes` | Context | Integer | Yes |
| 17 | `dam:width` | — | `width_px` | Context | Integer | Yes |
| 18 | `dam:height` | — | `height_px` | Context | Integer | Yes |
| 19 | `jcr:mimeType` / `dam:mtime` | — | `mime_type` | Context | As-is | Yes |
| 20 | `dam:created` | — | `created_at` | Context | ISO-8601 | Yes |
| 21 | `dam:lastModified` | — | `modified_at` | Context | ISO-8601 | Yes |
| 22 | `dc:source` | — | `source_system` | Context | Value: "AEM" | Yes |
| 23 | `dam:assetState` | — | `aem_activation_state` | Context | activated/draft | Yes |
| 24 | `jcr:path` | — | `aem_path` | Context | Full JCR path | Yes |
| 25 | — | `Price` | `price` | Context | Decimal string | Yes |
| 26 | — | `Currency` | `currency` | Context | ISO-4217 | Yes |

**Running total: 26 fields — well within Cloudinary's 100-field limit.**

## 2.3 Noise drop-list (do NOT migrate)

These AEM system fields add no business value and bloat Cloudinary context:

| Dropped field | Reason |
|---------------|--------|
| `jcr:created` | Internal node creation; use `dam:created` instead |
| `jcr:createdBy` | Internal system user |
| `jcr:lastModified` | Internal; use `dam:lastModified` |
| `jcr:lastModifiedBy` | Internal system user |
| `jcr:uuid` | Internal node UUID |
| `jcr:primaryType` | Node type metadata |
| `jcr:mixinTypes` | Node mixin metadata |
| `cq:lastReplicated` | Replication timestamp (migration-specific) |
| `cq:lastReplicatedBy` | Replication user |
| `cq:lastReplicationAction` | Replication action |
| `jcr:content/renditions/*` | Thumbnail/rendition references — skip bloat |
| `jcr:content/jcr:data` | Binary data — extracted as file, not metadata |
| `jcr:content/jcr:lastModified` | Internal |
| `dam:scene7Asset*` | Scene7-specific internal references |
| `cq:tags` (raw AEM tag paths) | Convert to flat Cloudinary tags instead |

## 2.4 Transformation rules

| Field | Rule |
|-------|------|
| `rights_expiry` | Convert to `YYYY-MM-DD`; null if missing; flag assets past expiry as `rights:expired` tag |
| `sku` | Uppercase, strip whitespace, reject empty |
| `campaign` | Map to both context `campaign` and tag `campaign:<value>` |
| `region` | Map to context `region` and tag `region:<value>`; validate against allowed region list |
| `keywords` | Split AEM multi-value into flat Cloudinary tags; lowercase; strip special chars |

## 2.5 Output artifact

`metadata-mapping-matrix.csv` — one row per field, ready to import into Cloudinary structured metadata or to drive the ShotFlow metadata CSV export.

Columns: `source_aem, source_p360, cloudinary_field, field_type, transformation, migrate_yn, notes`
