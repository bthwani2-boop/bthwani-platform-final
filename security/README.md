# Security & Privacy Policies

This directory contains the security and privacy policies for the BThwani platform, implementing the governance requirements including G-LEDGER-INVARIANTS, G-IDEMPOTENCY, G-WEBHOOK-HMAC, G-STEPUP-GUARD, G-PRIVACY-EXPORT, and G-TRACE=1.0.

## Structure

```
security/
├── OPA/                          # Open Policy Agent policies
│   ├── export_masked_only.rego   # Controls data export with masking requirements
│   ├── bulk_dry_run_required.rego # Requires dry-run for bulk operations
│   ├── finance_dual_sign.rego    # Dual-sign requirements for finance operations
│   ├── stepup_required.rego      # Step-up authentication requirements
│   └── tests/                    # OPA policy tests
├── PRIVACY_CATALOG.csv          # Privacy classification catalog
└── README.md                     # This file
```

## Key Components

### OPA Policies

Open Policy Agent (OPA) policies are written in Rego language and provide policy-as-code enforcement for:

- **Data Export Control**: Ensures sensitive data is properly masked before export
- **Bulk Operations Safety**: Requires dry-run validation for mass data operations
- **Financial Controls**: Enforces dual-sign requirements for high-risk operations
- **Authentication Levels**: Manages step-up authentication requirements

### Privacy Catalog

The `PRIVACY_CATALOG.csv` file defines privacy classifications for all database fields:

- **PII Levels**: none, low, medium, high
- **Encryption Requirements**: AES-GCM for sensitive data
- **Masking Strategies**: phone_partial, email_partial, full masking
- **Retention Policies**: Automatic data deletion schedules
- **Export Controls**: Masked-only or forbidden exports

## Usage

### Running OPA Tests

```bash
# Install OPA (if not already installed)
# Then run tests
opa test OPA/tests/
```

### Validating Policies

```bash
# Check a specific policy
opa check OPA/export_masked_only.rego

# Evaluate policy with input data
opa eval -i input.json -d OPA/export_masked_only.rego "data.export_masked_only.allow"
```

## Integration

These policies are integrated with:

- **Services**: Via OPA Guard services in each NestJS service
- **CI/CD**: Automated policy validation in GitHub Actions
- **Dashboards**: Policy decision visualization in admin interfaces
- **Guards**: Runtime policy enforcement via guard middleware

## Governance Compliance

This implementation ensures compliance with BThwani's security governance:

- **G-PRIVACY-EXPORT**: Export controls with mandatory masking
- **G-STEPUP-GUARD**: Authentication level management
- **G-IDEMPOTENCY**: Safe retry mechanisms
- **G-WEBHOOK-HMAC**: Secure webhook validation
- **G-TRACE=1.0**: Comprehensive audit trails
- **G-LEDGER-INVARIANTS**: Financial data integrity

## Development

When adding new policies:

1. Write the Rego policy in the `OPA/` directory
2. Add comprehensive tests in `OPA/tests/`
3. Update the `PRIVACY_CATALOG.csv` if needed
4. Update relevant service OPA guards
5. Add CI validation steps
6. Update this README

## Related Documentation

- `docs/SECURITY_MODEL.md`: Detailed security architecture
- `docs/PRIVACY_MODEL.md`: Privacy and data classification model
- `guards/README.md`: Runtime guard implementations
