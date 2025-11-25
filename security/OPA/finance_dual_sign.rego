# Finance Dual Sign Policy
# Requires dual authorization for high-risk financial operations

package finance_dual_sign

import future.keywords.if
import future.keywords.in

# Default deny
default allow := false

# Allow if dual sign requirements are met
allow if {
    # Operation requires dual sign
    requires_dual_sign(input.operation)

    # Both authorizations are present and valid
    input.authorization.primary_approver != ""
    input.authorization.secondary_approver != ""

    # Approvers are different people
    input.authorization.primary_approver != input.authorization.secondary_approver

    # Both approvers have required roles
    input.authorization.primary_role in ["admin", "finance", "sec"]
    input.authorization.secondary_role in ["admin", "finance", "sec"]

    # Approvals are within time window
    time.now_ns() - input.authorization.primary_timestamp < 3600000000000  # 1 hour
    time.now_ns() - input.authorization.secondary_timestamp < 3600000000000  # 1 hour
}

# Allow if operation doesn't require dual sign
allow if {
    not requires_dual_sign(input.operation)
}

# Determine if operation requires dual sign
requires_dual_sign(operation) if {
    # High-value settlements
    operation.type == "settlement_batch"
    operation.total_amount > input.config.VAR_DUAL_SIGN_AMOUNT_THRESHOLD
}

requires_dual_sign(operation) if {
    # Large batch operations
    operation.type in ["payout_batch", "refund_batch", "adjustment_batch"]
    operation.record_count > input.config.VAR_DUAL_SIGN_COUNT_THRESHOLD
}

requires_dual_sign(operation) if {
    # Critical finance operations
    operation.type in ["bank_account_change", "payment_method_change", "fee_structure_change"]
}

requires_dual_sign(operation) if {
    # Manual overrides
    operation.manual_override == true
}

# Audit trail requirements
audit_trail_required := true

# Notification requirements for dual sign operations
notify_compliance_officer if {
    operation.total_amount > input.config.VAR_COMPLIANCE_NOTIFY_THRESHOLD
}

notify_auditor if {
    operation.type in ["bank_account_change", "fee_structure_change"]
}
