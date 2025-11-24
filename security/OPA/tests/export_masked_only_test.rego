package export_masked_only

import future.keywords.if

# Test data
test_admin_can_export_anything if {
    allow with input as {
        "user": {"role": "admin"},
        "config": {"VAR_SENSITIVE_MODE_ENABLED": false},
        "export": {"fields": ["user_id", "phone_number", "balance"]},
        "privacy_catalog": []
    }
}

test_finance_can_export_masked_data if {
    allow with input as {
        "user": {"role": "finance"},
        "export": {
            "fields": ["user_id", "masked_phone", "masked_balance"],
            "masking_applied": true
        },
        "privacy_catalog": [
            {
                "field_name": "user_id",
                "pii_level": "none"
            },
            {
                "field_name": "phone_number",
                "pii_level": "high",
                "masking_strategy": "phone_partial"
            }
        ]
    }
}

test_support_cannot_export_sensitive_data if {
    not allow with input as {
        "user": {"role": "support"},
        "export": {
            "fields": ["user_id", "phone_number"],
            "masking_applied": false
        },
        "privacy_catalog": [
            {
                "field_name": "phone_number",
                "pii_level": "high"
            }
        ]
    }
}

test_aggregate_exports_allowed if {
    allow with input as {
        "user": {"role": "finance"},
        "export": {
            "export_type": "aggregate",
            "no_individual_records": true,
            "contains_pii": true
        }
    }
}

test_location_data_requires_masking if {
    allow with input as {
        "user": {"role": "admin"},
        "export": {
            "contains_location": true,
            "location_masking": "geohash"
        }
    }
}

test_financial_data_requires_dual_sign_for_non_finance if {
    not allow with input as {
        "user": {"role": "hr"},
        "export": {
            "contains_financial": true,
            "financial_masking_applied": false
        }
    }
}

test_stepup_required_for_pii_export if {
    stepup_required with input as {
        "export": {"contains_pii": true}
    }
}

test_stepup_required_for_bulk_export if {
    stepup_required with input as {
        "export": {"export_type": "bulk"}
    }
}

test_stepup_required_for_financial_export if {
    stepup_required with input as {
        "export": {"contains_financial": true}
    }
}
