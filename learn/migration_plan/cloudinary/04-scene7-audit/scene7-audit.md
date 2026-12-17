# 04 — Scene7 & 40+ Downstream URL Audit

**Objective:** Catalog every active Scene7 image preset and adaptive video stream URL; group 40+ downstream consumers into Tier-1 (direct app updates) vs Tier-2 (CDN edge redirects).

## 4.1 Scene7 preset inventory

Export from Scene7 Image Serving / Video API (or Scene7 Publishing System):

### Image presets (s7 / img)
| Preset name | Use case | Transformation (Scene7) | Cloudinary equivalent |
|-------------|----------|------------------------|----------------------|
| `s7` | Standard web | `wid=800&hei=600` | `w_800,h_600,c_fill` |
| `thumb` | Thumbnail | `wid=160&hei=120` | `w_160,h_120,c_fill` |
| `zoom` | Product zoom | `wid=1600` | `w_1600,c_limit` |
| `mobile` | Mobile web | `wid=480` | `w_480,c_limit,f_auto,q_auto` |
| `retina` | HiDPI | `wid=1600&fmt=png` | `w_1600,c_limit,f_auto,q_auto` |
| `social-square` | Social | `wid=1080&hei=1080` | `w_1080,h_1080,c_fill` |
| `email-header` | Email | `wid=600` | `w_600,c_limit,f_auto,q_auto` |

### Video presets / adaptive streams
| Preset name | Use case | Scene7 profile | Cloudinary equivalent |
|-------------|----------|----------------|----------------------|
| `video-adaptive-hls` | Adaptive streaming | HLS multi-bitrate | `sp_auto` + `f_hls`, `vc_auto` |
| `video-adaptive-dash` | Adaptive streaming | DASH multi-bitrate | `sp_auto` + `f_dash` |
| `video-mp4-720p` | Progressive download | MP4 720p | `w_1280,h_720,c_limit,f_mp4` |
| `video-mp4-1080p` | Progressive download | MP4 1080p | `w_1920,h_1080,c_limit,f_mp4` |
| `video-poster` | Poster frame | JPEG frame | `pg_1,w_1280,f_jpg` |

> Export actual preset list via Scene7 `getImagePresets` / `getVideoPresets` API. The table above is a template to fill in.

## 4.2 Downstream consumer tier matrix (40+ consumers)

| # | Consumer | Domain / App | URL pattern | Tier | Cutover action | Cloudinary mapping |
|---|----------|--------------|-------------|------|----------------|-------------------|
| 1 | Product PDP | `www.example.com` | `/s7img/{id}?preset=zoom` | Tier-1 | Update app to Cloudinary URL | `w_1600,c_limit` |
| 2 | Category page | `www.example.com` | `/s7img/{id}?preset=s7` | Tier-1 | Update app to Cloudinary URL | `w_800,h_600,c_fill` |
| 3 | Mobile app (iOS) | `app.example.com` | Scene7 image URL | Tier-1 | Update SDK to Cloudinary delivery | `w_480,c_limit,f_auto,q_auto` |
| 4 | Mobile app (Android) | `app.example.com` | Scene7 image URL | Tier-1 | Update SDK to Cloudinary delivery | `w_480,c_limit,f_auto,q_auto` |
| 5 | Email ESP | `esp.example.com` | `/s7img/{id}?preset=email-header` | Tier-1 | Update email templates | `w_600,c_limit` |
| 6 | Social publisher | `social.example.com` | `/s7img/{id}?preset=social-square` | Tier-1 | Update publisher | `w_1080,h_1080,c_fill` |
| 7 | CDN edge — www | `cdn.example.com` | `s7is.scene7.com/is/image/*` | Tier-2 | Edge redirect/rewrite | Same preset transformation |
| 8 | CDN edge — mobile | `m-cdn.example.com` | `s7is.scene7.com/is/image/*` | Tier-2 | Edge redirect/rewrite | Same preset transformation |
| 9 | Video player | `video.example.com` | `s7is.scene7.com/is/content/*` | Tier-1 | Update player src to Cloudinary `sp_auto` | Adaptive stream |
| 10 | Partner portal | `partner.example.com` | Scene7 URL | Tier-1 | Update portal | Same preset |
| 11–40 | [Additional consumers] | | | Tier-1/Tier-2 | | |

**Tier definitions:**
- **Tier-1 (Direct app update):** Application code hardcodes or constructs Scene7 URLs. Must be updated to generate Cloudinary delivery URLs. Cutover requires app release.
- **Tier-2 (CDN edge redirect):** CDN or proxy rewrites Scene7 origin requests. Can cut over at edge layer without app changes; map Scene7 preset → Cloudinary transformation in rewrite rules.

## 4.3 URL pattern catalog

### Scene7 image URL (origin)
```
https://s7is.scene7.com/is/image/{company}/{asset-id}?preset={preset-name}&fmt=jpg
```

### Scene7 video / adaptive stream URL
```
https://s7is.scene7.com/is/content/{company}/{asset-id}?fmt=m3u8
https://s7is.scene7.com/is/content/{company}/{asset-id}/manifest.f4m
```

### Cloudinary target URL pattern
```
https://res.cloudinary.com/{cloud-name}/image/upload/w_800,h_600,c_fill/f_auto,q_auto/{public-id}.jpg
https://res.cloudinary.com/{cloud-name}/video/upload/sp_auto/f_auto/{public-id}.m3u8
```

### Regex for Scene7 detection (audit scan)
```
s7is\.scene7\.com/is/(image|content)/[^/]+/[^?]+
```

## 4.4 Scene7 preset → Cloudinary transformation mapping rules

| Scene7 param | Cloudinary equivalent | Notes |
|--------------|----------------------|-------|
| `wid={n}` | `w_{n}` | Width |
| `hei={n}` | `h_{n}` | Height |
| `fmt=jpg` | `f_jpg` | Format |
| `fmt=png` | `f_png` | Format |
| `qlt={n}` | `q_{n}` | Quality (0–100) |
| `scl={n}` | `w_{n}%` / scale | Scale factor |
| `fit=crop` | `c_fill` | Crop mode |
| `fit=constrain` | `c_limit` | Fit within bounds |
| `roi=` | Custom crop region | Manual crop |
| `video adaptive` | `sp_auto` + `f_hls`/`f_dash` | Adaptive bitrate |
| `pg_{n}` | `pg_{n}` | Video poster/frame |

## 4.5 Output artifacts

1. `scene7-preset-inventory.csv` — full preset export from Scene7
2. `consumer-tier-matrix.csv` — 40+ consumers with tier assignment
3. `url-rewrite-rules.md` — Tier-2 CDN edge rewrite rules (Fastly/Akamai/Cloudfront/Azure CDN)
4. `cutover-plan.md` — Tier-1 app release schedule vs Tier-2 edge flip date
