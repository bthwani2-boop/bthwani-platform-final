# ToBeRemoved Directory

**Purpose:** Temporary collection of files candidate for deletion  
**Created:** 2025-12-05  
**Status:** ✅ ACTIVE  
**Renamed:** 2025-12-06 (from delete/ to ToBeRemoved/)

## Purpose

This directory is a **temporary staging area** for files that are candidates for deletion after human review.

## Guidelines

1. **Temporary**: Files here are NOT deleted automatically
2. **Human Review**: All files require manual review before final deletion
3. **Documentation**: Files should be documented with reason for deletion
4. **Safe**: Nothing in this directory is used by active code

## What Goes Here

Files that meet one or more of these criteria:
- **Contradictory**: Explicitly contradicts current SSOT
- **Duplicate**: Duplicate copies of files (after keeping the official one)
- **Outdated**: Reports or files that add no future value or cause confusion
- **Obsolete**: Files from deprecated features or old implementations

## What Does NOT Go Here

- ❌ Active production code
- ❌ Files referenced by active code
- ❌ SSOT files (even if outdated - use legacy/ instead)
- ❌ Files that would break the build if removed

## Process

1. **Identify**: File meets deletion criteria
2. **Move**: Move to ToBeRemoved/ (not copy)
3. **Document**: Add note in this README about what was moved and why
4. **Review**: Human review after 30 days
5. **Delete**: Final deletion after approval

## Safety

- Files in ToBeRemoved/ are NOT used by any code
- Files in ToBeRemoved/ are NOT referenced by any scripts
- Files in ToBeRemoved/ are NOT part of SSOT or governance

## Cleanup Schedule

- **Review**: Every 30 days
- **Delete**: After human approval
- **Documentation**: Update this README when files are added/removed

## SSOT Status

This directory is **NOT SSOT**. It's a temporary staging area for deletion candidates.

**Last Updated:** 2025-12-06  
**Maintainer:** Platform Governance
