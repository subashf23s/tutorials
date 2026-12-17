# 03 — Folder, Tag & Regional Taxonomy Design

**Objective:** Define the exact Cloudinary folder hierarchy and flat tag rules so Global, Regional, and Marketing teams can search and filter assets cleanly after go-live.

## 3.1 Cloudinary folder hierarchy

Cloudinary folders are string prefixes on `public_id`, e.g. `global/brand/logos/primary`. Use forward slashes only; no spaces; lowercase.

```
cloudinary-root/
├── global/
│   ├── brand/
│   │   ├── logos/
│   │   ├── wordmarks/
│   │   └── icons/
│   ├── campaigns/
│   │   └── {campaign-id}/
│   ├── product/
│   │   ├── hero/
│   │   ├── lifestyle/
│   │   └── packshot/
│   └── video/
│       ├── hero/
│       ├── social/
│       └── long-form/
├── regional/
│   ├── na/
│   │   ├── campaigns/
│   │   ├── product/
│   │   └── localized/
│   ├── apac/
│   │   ├── campaigns/
│   │   ├── product/
│   │   └── localized/
│   ├── emea/
│   │   ├── campaigns/
│   │   ├── product/
│   │   └── localized/
│   └── latam/
│       ├── campaigns/
│       ├── product/
│       └── localized/
├── marketing/
│   ├── social/
│   │   ├── instagram/
│   │   ├── facebook/
│   │   ├── linkedin/
│   │   └── tiktok/
│   ├── email/
│   ├── paid-media/
│   │   ├── display/
│   │   ├── search/
│   │   └── video/
│   └── seasonal/
│       ├── q1/
│       ├── q2/
│       ├── q3/
│       └── q4/
└── archive/
    ├── expired-rights/
    └── superseded/
```

**Naming convention:** `{team-or-scope}/{domain}/{sub-domain}/{asset-type}/` — all lowercase, kebab-case for multi-word segments.

## 3.2 Flat tag rules (controlled vocabulary)

Tags are flat strings on the asset. Use `namespace:value` format for filterable facets.

### Allowed tag namespaces

| Namespace | Values (example) | Used by |
|-----------|------------------|---------|
| `region` | `na`, `apac`, `emea`, `latam`, `global` | All teams |
| `campaign` | `summer_2026_na`, `holiday_2026` | Marketing, Regional |
| `category` | `footwear`, `apparel`, `accessories` | Regional, Marketing |
| `color` | `solar_red`, `midnight_blue`, `white` | Regional |
| `usage` | `hero`, `lifestyle`, `packshot`, `social`, `email`, `display` | Marketing |
| `asset-type` | `image`, `video`, `gif`, `svg` | All teams |
| `orientation` | `portrait`, `landscape`, `square` | Marketing |
| `rights` | `rights:active`, `rights:expired`, `rights:expiring-soon` | All teams (auto-tagged) |
| `tier` | `tier-1`, `tier-2` | Downstream audit output |
| `language` | `en`, `es`, `fr`, `de`, `ja`, `zh` | Regional |

### Tag syntax rules
- Lowercase only
- No spaces; use underscores `_` within values
- Prefix with namespace: `namespace:value`
- Max 50 tags per asset (Cloudinary soft limit; recommend ≤20)
- Multi-value AEM keywords → one tag per keyword

### Example tagged asset
```
public_id: regional/na/campaigns/summer_2026/hero-banner.jpg
tags: ["region:na", "campaign:summer_2026_na", "category:footwear", "usage:hero", "asset-type:image", "orientation:landscape", "rights:active", "language:en"]
context: { sku: "ABC-12345-SUM", rights_expiry: "2027-06-30", title: "Summer 2026 Hero Banner" }
```

## 3.3 Team search & filter presets

Save these as Cloudinary search queries / saved searches:

### Global team — brand & corporate
```
resource_type:image AND folder:global/brand/*
tags:region:global
```

### Regional team — NA
```
folder:regional/na/* AND tags:region:na
tags:rights:active
```

### Marketing team — social assets
```
folder:marketing/social/* AND tags:usage:social
tags:asset-type:image OR tags:asset-type:video
```

### Rights watch — expiring soon
```
tags:rights:expiring-soon OR context.rights_expiry:<[NOW-30d TO NOW+30d]>
```

## 3.4 Folder → tag mapping (migration-time rule)

When ShotFlow ingests an asset, derive folder from P360/AEM fields:

| Source region | Source campaign | Target folder pattern |
|---------------|-----------------|----------------------|
| Global / empty | Any | `global/campaigns/{campaign}/` |
| NA | summer_2026_na | `regional/na/campaigns/summer_2026_na/` |
| APAC | Any | `regional/apac/campaigns/{campaign}/` |
| EMEA | Any | `regional/emea/campaigns/{campaign}/` |
| LATAM | Any | `regional/latam/campaigns/{campaign}/` |
| Marketing | email | `marketing/email/{campaign}/` |
| Marketing | social/instagram | `marketing/social/instagram/{campaign}/` |

Fallback: `archive/superseded/{original-filename}` if region/campaign unmapped.

## 3.5 Access & policy notes

- Use Cloudinary folder-level upload presets so Regional teams can only upload to `regional/{region}/...`.
- Authenticated URLs + token-based delivery for `rights:expired` assets (optional enforcement layer).
- Tag-based restrictions: deny delivery of assets with `rights:expired` via Cloudinary transformation `e_deny` or payload-level filtering.
