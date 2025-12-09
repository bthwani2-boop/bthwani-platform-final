# Platform Deep Diagnostic Report (PDDR)

## Overview

**Platform Deep Diagnostic Report (PDDR)** is a comprehensive, automated diagnostic report that produces a complete digital and logical snapshot of the Bthwani platform state at the code/repo level, across all technical layers.

## Mode: ANALYZE_ONLY

PDDR operates in **ANALYZE_ONLY** mode:
- ✅ Reads all files in the repository
- ✅ Runs diagnostic checks and tests
- ✅ Generates reports in `registry/diagnostics/`
- ❌ No git commit
- ❌ No git push
- ❌ No code modifications

## Usage

### From Terminal

```powershell
# Direct execution
pwsh scripts/orchestrator/run-pdd.ps1

# Via orchestrator
pwsh scripts/orchestrator/universal-agent-orchestrator.ps1 -Task "pdd" -Mode "analyze"

# Quick mode (faster, less detailed)
pwsh scripts/orchestrator/run-pdd.ps1 -Quick
```

### Alias Setup (Optional)

Add to your PowerShell profile:

```powershell
function pdd {
    pwsh scripts/orchestrator/run-pdd.ps1 @args
}
```

Then simply run:
```powershell
pdd
```

## Output Files

All reports are saved in `registry/diagnostics/`:

1. **PDDR_SNAPSHOT.json** - Complete report in JSON format (SSoT)
2. **PDDR_REPORT.md** - Human-readable Markdown report
3. **PDDR_REPORT.html** - Visual HTML report with charts and tables
4. **PDDR_*.csv** - Supporting data files (if generated)

## Report Structure

PDDR consists of 18 sections (0-17):

- **Section 0:** Meta & Source - Report metadata and source information
- **Section 1:** Executive Summary - High-level overview
- **Section 2:** Methodology - Diagnostic framework and techniques
- **Section 3:** Layer Scores Overview - Summary of all layer scores
- **Section 4:** Repository Structure & Inventory - File structure analysis
- **Section 5:** OpenAPI & Operations - API and operations diagnostics
- **Section 6:** Backend Service Diagnostics - Backend services analysis
- **Section 7:** Frontend Apps Diagnostics - Mobile apps analysis
- **Section 8:** Web Surfaces Diagnostics - Web apps and dashboards
- **Section 9:** Traceability Diagnostics - Cross-layer traceability
- **Section 10:** Governance & Runtime - Policies and runtime vars
- **Section 11:** Infrastructure Diagnostics - DB, CI/CD, configs
- **Section 12:** Tests & Quality - Test coverage and quality metrics
- **Section 13:** Cross-Layer Consistency - Cross-layer alignment
- **Section 14:** Red Flags Report - Critical issues only
- **Section 15:** Readiness Scores & Waves - Readiness assessment
- **Section 16:** Final Snapshot - Current state summary
- **Section 17:** Appendices - Raw data and detailed exports

## Key Metrics

Each section provides:
- **Section Score** (0-10): Numerical assessment
- **Status**: OK | DEGRADED | BROKEN
- **Summary**: Brief description
- **Metrics**: Detailed numerical metrics
- **Issues**: List of identified problems
- **Next Actions**: Recommended actions

## Global Metrics

- **Global Progress Score** (0-100): Overall platform health
- **Overall Status**: OK | DEGRADED | BROKEN
- **Confidence Level**: Low | Medium | High
- **Risk Index** (0-10): Risk assessment
- **Maturity Index** (0-10): Platform maturity
- **Stability Index** (0-10): Stability assessment

## Design Principles

1. **ANALYZE_ONLY** - No modifications, only analysis
2. **Zero-Omission Protocol** - Every layer, file, service, screen, operation, endpoint, surface, dashboard, and trace is analyzed
3. **Cross-Layer Deep Audit** - Links OpenAPI ↔ Backend ↔ Frontend ↔ Dashboards ↔ Traceability ↔ SSoT/Runtime
4. **Single Snapshot** - Represents one point in time
5. **Structured, Machine-Readable, Human-Friendly** - JSON (SSoT) + Markdown + HTML

## Scope

PDDR analyzes:
- ✅ Repository structure and inventory
- ✅ OpenAPI specifications and operations
- ✅ Backend services (all 15 services)
- ✅ Frontend apps (USER, PARTNER, CAPTAIN, FIELD)
- ✅ Web surfaces (Website, Webapp, Dashboards)
- ✅ Traceability (full matrix)
- ✅ Governance and runtime vars (as code)
- ✅ Infrastructure (DB migrations, CI/CD, configs)
- ✅ Tests and quality metrics

**Out of Scope:**
- ❌ Orchestrator health (analyzed separately)
- ❌ Runtime environment state (only code/config analysis)
- ❌ External dependencies runtime state

## Integration with Orchestrator

PDDR uses the orchestrator as an internal engine to:
- Execute diagnostic checks
- Organize analysis workflows
- Ensure rule compliance

However, PDDR does **not** analyze or evaluate orchestrator health or internal state in the report content itself - it focuses exclusively on the platform code and repository.

## Examples

### Basic Report
```powershell
pdd
```

### Quick Report (Faster)
```powershell
pdd -Quick
```

### Verbose Output
```powershell
pdd -Verbose
```

## Troubleshooting

### PDDR generator not found
Ensure you're running from the repository root and that `scripts/orchestrator/diagnostics/pddr-generator.ps1` exists.

### Missing dependencies
PDDR requires:
- PowerShell 7+
- Git (for branch/commit info)
- Orchestrator core modules

### Slow execution
Use `-Quick` mode for faster analysis, or ensure you're excluding large directories in orchestrator config.

## See Also

- [Orchestrator Documentation](../README.md)
- [PDDR Specification](../../../registry/orchestrator/plans/PDDR_SPECIFICATION.md) (if available)

