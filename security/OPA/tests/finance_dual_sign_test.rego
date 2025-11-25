package finance_dual_sign

test_dual_sign_approved_allows_operation if {
    allow with input as {
        "operation": {
            "type": "settlement_batch",
            "total_amount": 100000
        },
        "authorization": {
            "primary_approver": "user_1",
            "secondary_approver": "user_2",
            "primary_role": "finance",
            "secondary_role": "admin",
            "primary_timestamp": time.now_ns() - 1800000000000,  # 30 minutes ago
            "secondary_timestamp": time.now_ns() - 1800000000000
        },
        "config": {"VAR_DUAL_SIGN_AMOUNT_THRESHOLD": 50000}
    }
}

test_missing_secondary_approval_denies if {
    not allow with input as {
        "operation": {
            "type": "settlement_batch",
            "total_amount": 100000
        },
        "authorization": {
            "primary_approver": "user_1",
            "secondary_approver": "",
            "primary_role": "finance",
            "secondary_role": "",
            "primary_timestamp": time.now_ns() - 1800000000000,
            "secondary_timestamp": 0
        },
        "config": {"VAR_DUAL_SIGN_AMOUNT_THRESHOLD": 50000}
    }
}

test_same_approver_denies if {
    not allow with input as {
        "operation": {
            "type": "settlement_batch",
            "total_amount": 100000
        },
        "authorization": {
            "primary_approver": "user_1",
            "secondary_approver": "user_1",  # Same approver
            "primary_role": "finance",
            "secondary_role": "admin",
            "primary_timestamp": time.now_ns() - 1800000000000,
            "secondary_timestamp": time.now_ns() - 1800000000000
        },
        "config": {"VAR_DUAL_SIGN_AMOUNT_THRESHOLD": 50000}
    }
}

test_small_amount_no_dual_sign_required if {
    allow with input as {
        "operation": {
            "type": "settlement_batch",
            "total_amount": 1000
        },
        "config": {"VAR_DUAL_SIGN_AMOUNT_THRESHOLD": 50000}
    }
}

test_bank_account_change_requires_dual_sign if {
    requires_dual_sign({"type": "bank_account_change", "total_amount": 0})
}

test_large_batch_requires_dual_sign if {
    requires_dual_sign({"type": "payout_batch", "record_count": 10000}) with input as {"config": {"VAR_DUAL_SIGN_COUNT_THRESHOLD": 5000}}
}
