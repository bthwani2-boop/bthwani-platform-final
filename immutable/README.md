# Immutable Directory

**Purpose:** Locked snapshots and final approved bundles  
**Created:** 2025-12-05  
**Status:** ✅ ACTIVE

## Purpose

This directory contains locked snapshots and final approved bundles that should not be modified.

## Contents

Examples of what goes here:
- C4 packages
- Closed OpenAPI exports
- Final acceptance bundles
- Locked snapshots (replaces old snapshots/ folder)

## Guidelines

1. **Immutable**: Files here should not be modified after creation
2. **Versioned**: Use version tags or timestamps in filenames
3. **Documented**: Each snapshot should have documentation

## Migration

- Old `snapshots/` folder content → `immutable/` (after review)
- Final build artifacts → `artifacts/final-build/` (not here)

## SSOT Status

This directory is for immutable snapshots, not active SSOT files.

**Last Updated:** 2025-12-05  
**Maintainer:** Platform Governance
