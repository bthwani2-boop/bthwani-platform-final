# Step-Up Authentication Required Policy
# Determines when additional authentication factors are required

package stepup_required

import future.keywords.if
import future.keywords.in

# Default allow (step-up not required)
default stepup_required := false

# Step-up required for sensitive operations
stepup_required if {
    input.operation.sensitivity_level == "high"
}

stepup_required if {
    input.operation.type in ["settlement_approve", "config_update", "export_unmasked", "bulk_operation"]
}

stepup_required if {
    input.operation.contains_pii == true
    input.operation.access_type in ["export", "bulk_update", "delete"]
}

stepup_required if {
    input.operation.financial_impact == true
    input.operation.amount > input.config.VAR_STEPUP_AMOUNT_THRESHOLD
}

stepup_required if {
    input.operation.risk_score > input.config.VAR_STEPUP_RISK_THRESHOLD
}

stepup_required if {
    # HR operations affecting employee data
    input.operation.type in ["salary_change", "employment_status_change", "bulk_hr_update"]
    input.user.role in ["hr", "admin"]
}

stepup_required if {
    # Partner critical operations
    input.operation.type in ["partner_bank_change", "partner_suspend", "partner_credit_limit_change"]
}

# Determine required authentication method
auth_method := "totp" if {
    input.operation.sensitivity_level == "high"
}

auth_method := "totp" if {
    input.operation.type in ["settlement_approve", "bank_account_change"]
}

auth_method := "sms" if {
    input.operation.sensitivity_level == "medium"
}

auth_method := "sms" if {
    input.operation.contains_pii == true
    input.operation.access_type == "read"
}

# Time window for step-up authentication
time_window_seconds := 300 if {  # 5 minutes default
    input.operation.sensitivity_level == "low"
}

time_window_seconds := 600 if {  # 10 minutes
    input.operation.sensitivity_level == "medium"
}

time_window_seconds := 1800 if {  # 30 minutes
    input.operation.sensitivity_level == "high"
}

time_window_seconds := 3600 if {  # 1 hour
    input.operation.type in ["settlement_approve", "config_update"]
}

# Session extension after step-up
extend_session := true if {
    input.operation.type in ["login_sensitive_area", "export_large_dataset"]
}

# Audit requirements
audit_required := true if {
    stepup_required
}

# Notification requirements
notify_security_team if {
    input.operation.failed_attempts > input.config.VAR_STEPUP_MAX_FAILURES
}

notify_user if {
    input.operation.stepup_expired == true
}
