# 04-scene7-audit / Tier-2 CDN edge rewrite rules

Tier-2 consumers pull Scene7 origin URLs at the CDN edge. Cut over by rewriting `s7is.scene7.com` requests to Cloudinary delivery URLs — no app changes required.

## Fastly (VCL example)

```vcl
sub vcl_recv {
  # Detect Scene7 origin requests
  if (req.url ~ "s7is.scene7.com/is/(image|content)/") {
    # Extract company, asset, preset from query string
    set req.backend = origin_cloudinary;
    # Rewrite host
    set req.http.host = "res.cloudinary.com";
    set req.url = "/image/upload/" + cloudinary_transform(req) + "/" + cloudinary_public_id(req);
  }
}

sub cloudinary_transform {
  # local sub: map Scene7 preset query param -> Cloudinary transformation string
  # Example: ?preset=zoom&fmt=jpg -> w_1600,c_limit/f_auto,q_auto
  declare local var.ct STRING;
  set var.ct = "w_1600,c_limit/f_auto,q_auto";  # default
  if (req.url.qs ~ "preset=zoom") {
    set var.ct = "w_1600,c_limit/f_auto,q_auto";
  } else if (req.url.qs ~ "preset=s7") {
    set var.ct = "w_800,h_600,c_fill/f_auto,q_auto";
  } else if (req.url.qs ~ "preset=thumb") {
    set var.ct = "w_160,h_120,c_fill/f_auto,q_auto";
  }
  return var.ct;
}

sub cloudinary_public_id {
  # local sub: extract public_id from Scene7 path
  declare local var.pid STRING;
  # path: /is/image/{company}/{asset-id} -> {company}/{asset-id}
  set var.pid = regsub(req.url, "^/is/(image|content)/([^/]+)/([^?]+)", "\2/\3");
  return var.pid;
}
```

## Akamai (Property Manager / PHP-like edge logic)

```
# Rule: Incoming host matches s7is.scene7.com
# Action: Rewrite to Cloudinary
#   Destination path: /image/upload/{transform}/{public-id}
#   Transform derived from query param 'preset' via lookup table:
#     zoom    -> w_1600,c_limit/f_auto,q_auto
#     s7      -> w_800,h_600,c_fill/f_auto,q_auto
#     thumb   -> w_160,h_120,c_fill/f_auto,q_auto
#     default -> w_800,h_600,c_fill/f_auto,q_auto
```

## CloudFront (CloudFront Functions / Lambda@Edge)

```javascript
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  
  // Match Scene7 origin
  var match = uri.match(/^\/is\/(image|content)\/([^\/]+)\/([^?]+)(\??.*)$/);
  if (!match) return request;
  
  var type = match[1];       // image or content
  var company = match[2];
  var asset = match[3];
  var qs = match[4] || "";
  
  var preset = "default";
  var presetMatch = qs.match(/preset=([^&]+)/);
  if (presetMatch) preset = presetMatch[1];
  
  var transforms = {
    zoom: "w_1600,c_limit/f_auto,q_auto",
    s7:   "w_800,h_600,c_fill/f_auto,q_auto",
    thumb:"w_160,h_120,c_fill/f_auto,q_auto",
    default: "w_800,h_600,c_fill/f_auto,q_auto"
  };
  
  var resourceType = type === "content" ? "video" : "image";
  var transform = transforms[preset] || transforms.default;
  var publicId = company + "/" + asset;
  
  request.uri = "/" + resourceType + "/upload/" + transform + "/" + publicId;
  request.headers.host.value = "res.cloudinary.com";
  
  return request;
}
```

## Azure CDN (Rules Engine)

```
Condition: URL path contains /is/image/ OR /is/content/
Action: URL rewrite
  Source: s7is.scene7.com
  Destination: res.cloudinary.com/{cloud-name}/{resource-type}/upload/{transform}/{public-id}
  Transform: query-string preset lookup (rules engine match conditions)
```

## Validation checklist for Tier-2 cutover

- [ ] Scene7 preset names enumerated and mapped to Cloudinary transforms
- [ ] Edge rewrite rule deployed to staging CDN
- [ ] Test: `curl -I https://cdn.example.com/is/image/co/asset?preset=zoom` → Cloudinary `200` with correct transformation
- [ ] Test: missing preset falls back to default transform (no 404)
- [ ] Cache-TTL aligned with Scene7 cache headers
- [ ] Cutover date scheduled; Scene7 origin kept as fallback for rollback
