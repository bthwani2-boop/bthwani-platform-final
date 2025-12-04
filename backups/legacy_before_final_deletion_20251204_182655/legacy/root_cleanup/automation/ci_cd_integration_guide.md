# CI/CD Integration Guide for BThwani Quality Assurance

## Overview
This guide provides instructions for integrating automated quality checks into your CI/CD pipeline.

## Available Automation Scripts

### 1. Automated Quality Check
**Location:** `automation/automated_quality_check.ps1`
**Purpose:** Performs comprehensive quality validation
**Exit Codes:**
- 0: All checks passed
- 1: Critical failures detected
- 2: Warnings present

**Usage:**
```bash
# PowerShell
powershell -ExecutionPolicy Bypass -File ./automation/automated_quality_check.ps1 -RepoRoot .

# Bash (cross-platform)
pwsh -Command "& ./automation/automated_quality_check.ps1 -RepoRoot ."
```

### 2. Cache Refresh
**Location:** `automation/refresh_caches.ps1`
**Purpose:** Updates analysis caches for faster subsequent runs
**Usage:**
```bash
powershell -ExecutionPolicy Bypass -File ./automation/refresh_caches.ps1 -RepoRoot .
```

### 3. Fast Analysis
**Location:** `scripts/fast_analysis.ps1`
**Purpose:** Quick analysis using cached data
**Usage:**
```bash
powershell -ExecutionPolicy Bypass -File ./scripts/fast_analysis.ps1 -RepoRoot .
```

## GitHub Actions Integration

### Basic Quality Check Workflow
```yaml
name: Quality Assurance
on: [push, pull_request]

jobs:
  quality:
    runs-on: windows-latest  # or ubuntu-latest
    steps:
    - uses: actions/checkout@v4

    - name: Run Quality Checks
      shell: pwsh
      run: |
        ./automation/automated_quality_check.ps1 -RepoRoot .
```

### Advanced Workflow with Caching
```yaml
name: Advanced Quality Assurance
on:
  push:
    branches: [main, develop]
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM

jobs:
  quality-check:
    runs-on: windows-latest
    steps:
    - uses: actions/checkout@v4

    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'

    - name: Install Dependencies
      run: npm ci

    - name: ESLint Check
      run: npm run lint

    - name: API Parity Check
      run: npm run parity:check

    - name: Automated Quality Check
      shell: pwsh
      run: ./automation/automated_quality_check.ps1 -RepoRoot .

  cache-maintenance:
    runs-on: windows-latest
    if: github.event_name == 'schedule'
    steps:
    - uses: actions/checkout@v4

    - name: Refresh Caches
      shell: pwsh
      run: ./automation/refresh_caches.ps1 -RepoRoot .
```

## Jenkins Integration

### Pipeline Script
```groovy
pipeline {
    agent any

    stages {
        stage('Quality Assurance') {
            steps {
                powershell '''
                    ./automation/automated_quality_check.ps1 -RepoRoot .
                    if ($LASTEXITCODE -ne 0) {
                        throw "Quality checks failed"
                    }
                '''
            }
        }

        stage('Cache Refresh') {
            steps {
                powershell './automation/refresh_caches.ps1 -RepoRoot .'
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'reports/**/*.txt, reports/**/*.csv', fingerprint: true
        }
        failure {
            // Send notifications
            echo 'Quality checks failed!'
        }
    }
}
```

## Azure DevOps Integration

### YAML Pipeline
```yaml
trigger:
  branches:
    include: [main, develop]

pool:
  vmImage: 'windows-latest'

steps:
- task: PowerShell@2
  displayName: 'Run Quality Checks'
  inputs:
    targetType: 'inline'
    script: |
      ./automation/automated_quality_check.ps1 -RepoRoot .
      if ($LASTEXITCODE -ne 0) {
          Write-Error "Quality checks failed"
          exit 1
      }

- task: PowerShell@2
  displayName: 'Refresh Caches'
  inputs:
    targetType: 'inline'
    script: |
      ./automation/refresh_caches.ps1 -RepoRoot .

- task: PublishBuildArtifacts@1
  displayName: 'Publish Reports'
  inputs:
    pathToPublish: 'reports'
    artifactName: 'QualityReports'
```

## Monitoring and Alerts

### Quality Metrics to Monitor
1. **Cache Health:** Ensure caches are up-to-date
2. **Test Results:** Track pass/fail rates
3. **Performance:** Monitor execution times
4. **Coverage:** Track API coverage metrics

### Alert Thresholds
- **Critical:** Any quality check failure
- **Warning:** Performance degradation > 50%
- **Info:** Cache refresh completion

## Best Practices

### 1. Pre-commit Hooks
```bash
# Add to .pre-commit-config.yaml
repos:
- repo: local
  hooks:
  - id: quality-check
    name: Quality Assurance Check
    entry: powershell -ExecutionPolicy Bypass -File ./automation/automated_quality_check.ps1 -RepoRoot .
    language: system
    pass_filenames: false
```

### 2. Branch Protection
- Require quality checks to pass before merge
- Require code review for critical changes
- Set up required status checks in GitHub

### 3. Scheduled Maintenance
- Daily cache refresh
- Weekly deep analysis
- Monthly quality audits

## Troubleshooting

### Common Issues

**Issue:** Scripts fail with execution policy errors
**Solution:** Use `powershell -ExecutionPolicy Bypass -File script.ps1`

**Issue:** Cache files corrupted
**Solution:** Delete cache directory and run refresh script

**Issue:** CI/CD timeout
**Solution:** Optimize scripts for faster execution or increase timeout

**Issue:** Permission errors
**Solution:** Ensure CI/CD agent has write permissions to cache and reports directories

## Support

For issues or questions about CI/CD integration:
1. Check the automation scripts for error messages
2. Review the CI/CD logs for detailed output
3. Consult the quality check script for specific failure reasons
4. Refer to this guide for configuration examples
