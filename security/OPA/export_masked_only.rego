# Export Masked Only Policy
# Ensures that sensitive data exports are properly masked according to privacy catalog

package export_masked_only

import future.keywords.if
import future.keywords.in

# Default deny
default allow := false

# Allow export if all sensitive fields are properly masked
allow if {
    # User has required role for export operations
    input.user.role in ["admin", "finance", "hr", "sec"]

    # Sensitive mode is not enabled (unless user is admin/sec)
    not input.config.VAR_SENSITIVE_MODE_ENABLED
} else if {
    input.user.role in ["admin", "sec"]
}

allow if {
    # For non-admin users, check that all exported fields comply with privacy catalog
    input.user.role in ["finance", "hr", "support"]

    # Check each exported field against privacy catalog
    every field in input.export.fields {
        field_allowed(field, input.privacy_catalog)
    }
}

# Check if a field is allowed to be exported based on privacy catalog
field_allowed(field_name, catalog) if {
    # Find the field in privacy catalog
    some entry in catalog
    entry.field_name == field_name

    # Allow if PII level is none
    entry.pii_level == "none"
}

field_allowed(field_name, catalog) if {
    # Find the field in privacy catalog
    some entry in catalog
    entry.field_name == field_name

    # For low/medium PII, allow only if masking strategy is applied
    entry.pii_level in ["low", "medium"]
    input.export.masking_applied == true

    # Check that masking strategy matches catalog requirement
    entry.masking_strategy != "none"
}

field_allowed(field_name, catalog) if {
    # Find the field in privacy catalog
    some entry in catalog
    entry.field_name == field_name

    # High PII fields are never allowed in exports (except for admin/sec with explicit approval)
    entry.pii_level == "high"
    input.user.role in ["admin", "sec"]
    input.export.high_pii_approved == true
}

# Additional checks for aggregate exports
allow if {
    input.export.export_type == "aggregate"

    # Aggregates are allowed even for sensitive data if no individual records are exposed
    input.export.no_individual_records == true
}

# Geographic data masking requirement
allow if {
    input.export.contains_location == true

    # Must use geohash or remove location data
    input.export.location_masking in ["geohash", "removed"]
}

# Financial data special rules
allow if {
    input.export.contains_financial == true

    # Finance role can export masked financial data
    input.user.role == "finance"
    input.export.financial_masking_applied == true
}

allow if {
    input.export.contains_financial == true

    # Admin/sec can export with dual sign approval
    input.user.role in ["admin", "sec"]
    input.export.dual_sign_approved == true
}

# Step-up authentication required for sensitive exports
stepup_required if {
    input.export.contains_pii == true
}

stepup_required if {
    input.export.export_type == "bulk"
}

stepup_required if {
    input.export.contains_financial == true
}
