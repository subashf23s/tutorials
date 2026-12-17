#!/usr/bin/env python3
"""
ShotFlow Extractor — skeleton for AEM → Cloud Staging (S3/Azure) extraction.

Pulls ONLY original master files (skips AEM thumbnail/rendition bloat) and
metadata CSVs from AEM. Idempotent, checkpointed, batch-oriented.

Usage:
    python shotflow-extractor.py --config config.yaml --batch-size 1000 --dry-run
"""

import argparse
import csv
import hashlib
import json
import logging
import os
import sys
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator, Optional

# ---------------------------------------------------------------------------
# Configuration (load from YAML/env in production)
# ---------------------------------------------------------------------------

@dataclass
class AEMConfig:
    host: str
    username: str
    password: str
    asset_query: str = (
        "path=/content/dam&type=dam:Asset&property=cq:lastReplicated&"
        "property.operation=exists&p.limit=1000&p.hits=full"
    )
    # Node path to the original binary data (AEM 6.5: jcr:content/jcr:data)
    binary_node: str = "jcr:content/jcr:data"
    # Rendition subtree to skip entirely
    skip_renditions: bool = True


@dataclass
class StagingConfig:
    provider: str  # "s3" or "azure"
    bucket: str
    prefix: str = "shotflow-staging"
    region: str = "us-east-1"


@dataclass
class ShotFlowConfig:
    aem: AEMConfig
    staging: StagingConfig
    batch_size: int = 1000
    max_file_size_bytes: int = 104_857_600  # 100 MB
    dry_run: bool = False
    checkpoint_path: str = "/tmp/shotflow-checkpoint.json"


# ---------------------------------------------------------------------------
# Data models
# ---------------------------------------------------------------------------

@dataclass
class Asset:
    asset_id: str
    path: str
    title: str
    original_filename: str
    mime_type: str
    size_bytes: int
    width_px: Optional[int]
    height_px: Optional[int]
    created_at: Optional[str]
    modified_at: Optional[str]
    aem_path: str
    metadata: dict = field(default_factory=dict)


@dataclass
class ExtractionResult:
    asset_id: str
    status: str  # staged | skipped | rejected
    reason: str = ""
    size_bytes: int = 0
    sha256: str = ""
    public_id: str = ""


# ---------------------------------------------------------------------------
# AEM client (stub — implement with requests / AEM API)
# ---------------------------------------------------------------------------

class AEMClient:
    def __init__(self, cfg: AEMConfig):
        self.cfg = cfg
        # TODO: initialize requests.Session with auth

    def query_assets(self, after_modified: Optional[str] = None) -> Iterator[dict]:
        """Yield raw AEM asset node JSON from Query Builder."""
        # TODO: implement GET /libs/cq/search/content/querydebug.html or
        #       /api/assets with Query Builder JSON servlet.
        #       Filter: cq:lastReplicated exists (activated), paginate by p.limit.
        raise NotImplementedError

    def get_binary(self, asset_path: str) -> bytes:
        """Stream original master bytes only. Skip renditions subtree."""
        # TODO: GET {host}{asset_path}{cfg.binary_node}
        #       Do NOT descend into jcr:content/renditions/*
        raise NotImplementedError

    def get_metadata(self, asset_path: str) -> dict:
        """Return flattened AEM metadata per 02-metadata-mapping matrix."""
        raise NotImplementedError


# ---------------------------------------------------------------------------
# Staging client (S3 / Azure stub)
# ---------------------------------------------------------------------------

class StagingClient:
    def __init__(self, cfg: StagingConfig):
        self.cfg = cfg

    def upload_bytes(self, key: str, data: bytes) -> str:
        """Upload bytes to staging; return object URL / etag."""
        raise NotImplementedError

    def upload_csv(self, key: str, rows: list[dict], fieldnames: list[str]) -> str:
        """Upload a metadata CSV batch."""
        raise NotImplementedError

    def upload_manifest(self, key: str, manifest: dict) -> str:
        """Upload batch manifest JSON."""
        raise NotImplementedError


# ---------------------------------------------------------------------------
# Checkpoint / idempotency
# ---------------------------------------------------------------------------

class CheckpointStore:
    def __init__(self, path: str):
        self.path = path
        self.state = self._load()

    def _load(self) -> dict:
        if os.path.exists(self.path):
            with open(self.path) as f:
                return json.load(f)
        return {"last_asset_id": None, "last_modified": None, "batch_id": None}

    def save(self, last_asset_id: str, last_modified: str, batch_id: str):
        self.state = {
            "last_asset_id": last_asset_id,
            "last_modified": last_modified,
            "batch_id": batch_id,
        }
        with open(self.path, "w") as f:
            json.dump(self.state, f, indent=2)

    def get(self) -> dict:
        return self.state


# ---------------------------------------------------------------------------
# Extractor
# ---------------------------------------------------------------------------

class ShotFlowExtractor:
    def __init__(self, cfg: ShotFlowConfig):
        self.cfg = cfg
        self.aem = AEMClient(cfg.aem)
        self.staging = StagingClient(cfg.staging)
        self.checkpoint = CheckpointStore(cfg.checkpoint_path)
        self.logger = logging.getLogger("shotflow")

    def run(self):
        batch_id = f"batch-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}"
        batch_dir = f"{self.cfg.staging.prefix}/{batch_id}"

        metadata_rows = []
        manifest_assets = []
        count = 0
        skipped = 0
        rejected = 0

        cp = self.checkpoint.get()
        self.logger.info(
            "Starting ShotFlow batch=%s checkpoint=%s", batch_id, cp
        )

        for raw in self.aem.query_assets(after_modified=cp.get("last_modified")):
            count += 1
            try:
                asset = self._build_asset(raw)
            except Exception as exc:  # noqa: BLE001
                rejected += 1
                self.logger.warning("Reject asset parse error: %s", exc)
                continue

            # Oversized guard (from 01-asset-audit Q4)
            if asset.size_bytes > self.cfg.max_file_size_bytes:
                skipped += 1
                self.logger.info(
                    "Skip oversized asset=%s size=%d", asset.asset_id, asset.size_bytes
                )
                continue

            # Extract original master bytes only (skip rendition bloat)
            if not self.cfg.dry_run:
                try:
                    data = self.aem.get_binary(asset.path)
                except Exception as exc:  # noqa: BLE001
                    rejected += 1
                    self.logger.warning("Binary read failed asset=%s: %s", asset.asset_id, exc)
                    continue

                sha256 = hashlib.sha256(data).hexdigest()
                ext = Path(asset.original_filename).suffix or ".bin"
                date_path = datetime.now(timezone.utc).strftime("%Y/%m/%d")
                staging_key = (
                    f"{batch_dir}/originals/{date_path}/{asset.asset_id}{ext}"
                )
                self.staging.upload_bytes(staging_key, data)
            else:
                sha256 = "dry-run"
                staging_key = f"{batch_dir}/originals/DRY-RUN/{asset.asset_id}"

            # Build Cloudinary public_id from taxonomy (03-taxonomy)
            public_id = self._derive_public_id(asset)

            # Metadata row for CSV (02-metadata-mapping columns)
            row = {
                "asset_id": asset.asset_id,
                "public_id": public_id,
                "title": asset.title,
                "original_filename": asset.original_filename,
                "mime_type": asset.mime_type,
                "file_size_bytes": asset.size_bytes,
                "width_px": asset.width_px or "",
                "height_px": asset.height_px or "",
                "created_at": asset.created_at or "",
                "modified_at": asset.modified_at or "",
                "aem_path": asset.aem_path,
                "folder_path": os.path.dirname(public_id),
                "tags": ",".join(asset.metadata.get("tags", [])),
                **asset.metadata,
            }
            metadata_rows.append(row)

            manifest_assets.append({
                "asset_id": asset.asset_id,
                "public_id": public_id,
                "sha256": sha256,
                "size_bytes": asset.size_bytes,
                "mime_type": asset.mime_type,
                "status": "staged",
                "cloudinary_uploaded": False,
            })

            # Checkpoint every batch_size assets
            if count % self.cfg.batch_size == 0 and not self.cfg.dry_run:
                self._flush_batch(batch_id, metadata_rows, manifest_assets)
                metadata_rows.clear()
                manifest_assets.clear()
                self.checkpoint.save(asset.asset_id, asset.modified_at or "", batch_id)

        # Final flush
        if metadata_rows and not self.cfg.dry_run:
            self._flush_batch(batch_id, metadata_rows, manifest_assets)
            self.checkpoint.save(
                manifest_assets[-1]["asset_id"],
                manifest_assets[-1].get("modified_at", ""),
                batch_id,
            )

        self.logger.info(
            "Batch complete: processed=%d staged=%d skipped=%d rejected=%d",
            count, len(manifest_assets), skipped, rejected,
        )

    def _build_asset(self, raw: dict) -> Asset:
        # TODO: map raw AEM node JSON → Asset dataclass using property names
        #       from your AEM version (dam:size, dam:width, jcr:title, etc.)
        raise NotImplementedError

    def _derive_public_id(self, asset: Asset) -> str:
        # Map AEM/P360 fields to Cloudinary folder per 03-taxonomy folder-hierarchy
        region = asset.metadata.get("region", "global")
        campaign = asset.metadata.get("campaign", "uncategorized")
        safe_name = Path(asset.original_filename).stem.lower().replace(" ", "-")
        return f"regional/{region}/campaigns/{campaign}/{safe_name}"

    def _flush_batch(
        self, batch_id: str, metadata_rows: list[dict], manifest_assets: list[dict]
    ):
        batch_dir = f"{self.cfg.staging.prefix}/{batch_id}"
        fieldnames = list(metadata_rows[0].keys()) if metadata_rows else []

        self.staging.upload_csv(
            f"{batch_dir}/metadata/assets.csv", metadata_rows, fieldnames
        )

        manifest = {
            "batch_id": batch_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "asset_count": len(manifest_assets),
            "assets": manifest_assets,
        }
        self.staging.upload_manifest(f"{batch_dir}/manifests/manifest.json", manifest)


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

    parser = argparse.ArgumentParser(description="ShotFlow AEM → staging extractor")
    parser.add_argument("--config", required=True, help="Path to config YAML/JSON")
    parser.add_argument("--batch-size", type=int, default=1000)
    parser.add_argument("--dry-run", action="store_true", help="Do not write to staging")
    args = parser.parse_args()

    # TODO: load config file into ShotFlowConfig
    cfg = ShotFlowConfig(
        aem=AEMConfig(
            host=os.getenv("AEM_HOST", ""),
            username=os.getenv("AEM_USER", ""),
            password=os.getenv("AEM_PASS", ""),
        ),
        staging=StagingConfig(
            provider=os.getenv("STAGING_PROVIDER", "s3"),
            bucket=os.getenv("STAGING_BUCKET", ""),
        ),
        batch_size=args.batch_size,
        dry_run=args.dry_run,
    )

    extractor = ShotFlowExtractor(cfg)
    extractor.run()


if __name__ == "__main__":
    main()
