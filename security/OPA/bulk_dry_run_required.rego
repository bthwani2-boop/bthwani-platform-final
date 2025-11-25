# Bulk Operations Dry Run Required Policy
# Ensures that bulk operations go through dry-run validation first

package bulk_dry_run_required

import future.keywords.if
import future.keywords.in

# Default deny for bulk operations without dry-run
default allow := false

# Allow bulk operation if dry-run was performed and approved
allow if {
    # Dry run must have been executed
    input.operation.dry_run_performed == true

    # Dry run results must be reviewed and approved
    input.operation.dry_run_approved == true

    # Dry run must be recent (within last hour)
    time.now_ns() - input.operation.dry_run_timestamp < 3600000000000  # 1 hour in nanoseconds
}

# Allow if operation is not actually bulk (false positive)
allow if {
    input.operation.actual_record_count < input.config.VAR_BULK_THRESHOLD
}

# Allow emergency operations with elevated approval
allow if {
    input.operation.emergency == true
    input.user.role in ["admin", "sec"]
    input.operation.emergency_approved == true
    input.operation.emergency_reason != ""
}

# Finance operations have additional dual-sign requirement
dual_sign_required if {
    input.operation.type in ["settlement_batch", "payout_batch", "salary_batch"]
    input.operation.record_count > input.config.VAR_DUAL_SIGN_THRESHOLD
}

# Step-up authentication required for bulk operations
stepup_required if {
    input.operation.type in ["user_update", "partner_update", "hr_update", "finance_update"]
}

stepup_required if {
    input.operation.record_count > input.config.VAR_STEPUP_BULK_THRESHOLD
}

# Logging requirements for bulk operations
audit_required := true if {
    input.operation.type in ["settlement_batch", "payout_batch", "user_deactivation", "data_deletion"]
}

audit_required := true if {
    input.operation.record_count > input.config.VAR_AUDIT_BULK_THRESHOLD
}

# Notification requirements
notify_stakeholders if {
    input.operation.type in ["settlement_batch", "salary_batch", "mass_user_update"]
    input.operation.record_count > input.config.VAR_NOTIFY_BULK_THRESHOLD
}

# Rollback plan required
rollback_required if {
    input.operation.type in ["data_deletion", "schema_change", "mass_update"]
}

rollback_required if {
    input.operation.risk_level == "high"
}

# Performance impact assessment required
performance_assessment_required if {
    input.operation.record_count > input.config.VAR_PERFORMANCE_THRESHOLD
}

performance_assessment_required if {
    input.operation.type in ["index_creation", "data_migration", "cache_invalidation"]
}
