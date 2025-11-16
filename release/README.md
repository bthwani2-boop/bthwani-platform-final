# Release Artifacts

## Purpose

This folder is reserved for **release-time artifacts** such as:
- Release bundles (ZIP/TAR) for specific environments.
- SBOM (Software Bill of Materials) exports.
- Checksum files (SHA256) for published builds.
- Human-readable release notes (if not already in docs/).

## Relationship to CI/CD

- CI pipelines can publish artifacts into elease/ when building tagged versions.
- docs/BUILD_REPORT_*.md provide human-readable reports; elease/ can host machine-consumable bundles.

## Notes

- No source code should live here â€” only build outputs and metadata.
