# SSOT Snapshots

This directory contains locked snapshots of the SSOT_INDEX and all referenced governance files.

## Purpose

Snapshots are created before major milestones (e.g., dashboard design phase) to:
- Lock the current state of all governance files
- Provide a baseline for validation
- Enable rollback if needed
- Track changes over time

## Naming Convention

Snapshots follow the format: `SSOT_SNAPSHOT_{YYYYMMDD_HHMM}_LOCK.json`

Example: `SSOT_SNAPSHOT_20250217_1430_LOCK.json`

## Contents

Each snapshot includes:
- Snapshot metadata (tag, timestamp, creator)
- Git tag and commit hash
- SSOT_INDEX version and state
- SHA256 hashes for all referenced files
- Git commit hashes for traceability
- Service/Application/Dashboard status summary

## Generating a Snapshot

```powershell
# Generate snapshot with auto-generated tag
.\scripts\generate-ssot-snapshot.ps1

# Generate snapshot with custom tag
.\scripts\generate-ssot-snapshot.ps1 -SnapshotTag "SSOT_SNAPSHOT_20250217_1430_LOCK"
```

## Validation

To validate a snapshot:

```powershell
# Compare current files with snapshot
.\scripts\validate-ssot-snapshot.ps1 -SnapshotPath "snapshots/SSOT_SNAPSHOT_20250217_1430_LOCK.json"
```

## Usage

Snapshots are used by:
- `ORCH.enforce.yaml` — Precondition check
- CI/CD pipelines — Baseline validation
- Dashboard design phase — Locked governance state

## Retention

- Keep all snapshots indefinitely
- Archive old snapshots (>1 year) to cold storage
- Maintain at least the last 10 snapshots in active storage

