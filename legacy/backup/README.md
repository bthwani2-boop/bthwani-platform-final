# Backup Scripts

## Purpose

This folder is reserved **only** for backup/restore scripts and automation glue, for example:
- Scripts to trigger database backups (via managed services APIs).
- Scripts to sync artifacts to backup storage.

## Critical Rule

> **No production data or secrets should ever be committed here.**

- Only scripts and configuration templates are allowed.
- All real secrets must come from the runtime environment or secret managers.

## Relationship to Other Folders

- migrations/: schema changes (not data backups).
- elease/: build artifacts and SBOM, which might be copied/archived by backup scripts.
