# Discovery and Architectue

## Full Asset & Storage Audit (2.1M/50TB)
Run queries to AEM to get exact counts of images, videos, oversized files (>100MB), and duplicate files across the 50 TB library so we only migrate clean, activate assets.

## P360 & AEM Metadata Field Mapping
Review every AEM descriptive label and Informatica P360 product field(SKU, Campaign, Rights Expiry) and map them 1-to-1 into cloudinary's 100-field limit while dropping system noise.

## Folder,Tag & Regional Taxonomy Design
Define the exact folder hierarchy and flat tag rules in Cloudinary so Global, Regional, and Marketing teams can search and filter assets cleanly after go-live.

## Scene7 & 40+ Downstream URL Audit
Catalog every active Scene7 image preset and adaptive video stream URL, grouping all 40+ downstream consumers into Tier-1 direct app updates vs.Tier-2 CDN edge redirects.

## Upsteam Decoupling & ShotFlow Middleware Design
Build automated extraction jobs to pull only original master files(skipping AEM thumbnail bloat) and metadata CSVs from AEM into cloud staging storage(S3/Azure)