package stepup_required

test_high_sensitivity_requires_stepup if {
    stepup_required with input as {
        "operation": {"sensitivity_level": "high"}
    }
}

test_settlement_approve_requires_stepup if {
    stepup_required with input as {
        "operation": {"type": "settlement_approve"}
    }
}

test_pii_export_requires_stepup if {
    stepup_required with input as {
        "operation": {
            "contains_pii": true,
            "access_type": "export"
        }
    }
}

test_financial_operation_above_threshold_requires_stepup if {
    stepup_required with input as {
        "operation": {
            "financial_impact": true,
            "amount": 10000
        },
        "config": {"VAR_STEPUP_AMOUNT_THRESHOLD": 5000}
    }
}

test_hr_salary_change_requires_stepup if {
    stepup_required with input as {
        "operation": {"type": "salary_change"},
        "user": {"role": "hr"}
    }
}

test_low_sensitivity_no_stepup_required if {
    not stepup_required with input as {
        "operation": {"sensitivity_level": "low"}
    }
}

test_totp_required_for_high_sensitivity if {
    auth_method == "totp" with input as {
        "operation": {"sensitivity_level": "high"}
    }
}

test_sms_required_for_medium_sensitivity if {
    auth_method == "sms" with input as {
        "operation": {"sensitivity_level": "medium"}
    }
}

test_time_window_30_minutes_for_high_sensitivity if {
    time_window_seconds == 1800 with input as {
        "operation": {"sensitivity_level": "high"}
    }
}

test_time_window_5_minutes_for_low_sensitivity if {
    time_window_seconds == 300 with input as {
        "operation": {"sensitivity_level": "low"}
    }
}

test_audit_required_when_stepup_required if {
    audit_required with input as {
        "operation": {"sensitivity_level": "high"}
    }
}
