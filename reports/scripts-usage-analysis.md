# Scripts Usage Analysis Report
Generated: 2025-12-06T21:39:01.387Z

## 📊 Summary

| Metric | Count | Percentage |
|--------|-------|------------|
| **Total Scripts** | 291 | 100% |
| **Active (Keep)** | 66 | 22.7% |
| **Obsolete** | 2 | 0.7% |
| **Cleanup Candidates** | 225 | 77.3% |

## 📁 Scripts by Type

| Type | Count |
|------|-------|
| ps1 | 162 |
| ts | 52 |
| py | 45 |
| js | 24 |
| sh | 3 |
| mjs | 3 |
| bat | 2 |

## ✅ Referenced in package.json (34)

- `scripts\build-master-openapi.ts` (ts, 1009 lines)
- `scripts\check-all-ops-parity.ps1` (ps1, 258 lines)
- `scripts\check-routes-parity.ts` (ts, 710 lines)
- `scripts\generate-tailwind-config.ts` (ts, 249 lines)
- `scripts\guard-border-radius-tokens.ts` (ts, 211 lines)
- `scripts\guard-shadow-tokens.ts` (ts, 241 lines)
- `scripts\guard-spacing-tokens.ts` (ts, 252 lines)
- `scripts\guard-typography-tokens.ts` (ts, 166 lines)
- `scripts\guard-ui-tokens.ts` (ts, 172 lines)
- `scripts\guards\G-VERSION-COMPATIBILITY.ts` (ts, 288 lines)
- `scripts\guards\META_GUARDS\guard-code-quality.ts` (ts, 304 lines)
- `scripts\guards\META_GUARDS\guard-guards-coverage.ts` (ts, 255 lines)
- `scripts\guards\META_GUARDS\guard-guards-duplication.ts` (ts, 225 lines)
- `scripts\guards\META_GUARDS\guard-guards-health.ts` (ts, 195 lines)
- `scripts\guards\META_GUARDS\guard-guards-inventory.ts` (ts, 332 lines)
- `scripts\guards\META_GUARDS\guard-guards-registry.ts` (ts, 253 lines)
- `scripts\guards\META_GUARDS\guard-integration-complete.ts` (ts, 247 lines)
- `scripts\guards\META_GUARDS\guard-platform-completeness.ts` (ts, 530 lines)
- `scripts\guards\META_GUARDS\guard-routes-parity.ts` (ts, 482 lines)
- `scripts\guards\META_GUARDS\run_meta_guards.ts` (ts, 103 lines)
- `scripts\guards\openapi-parity-guard.ts` (ts, 343 lines)
- `scripts\guards\run_all_guards.ts` (ts, 100 lines)
- `scripts\guard_routes_parity.mjs` (mjs, 534 lines)
- `scripts\health-check.js` (js, 65 lines)
- `scripts\migrate-colors.ts` (ts, 157 lines)
- `scripts\parity-dashboard.js` (js, 168 lines)
- `scripts\performance-test-dsh-orders.ts` (ts, 124 lines)
- `scripts\pre-deployment-validation.ps1` (ps1, 894 lines)
- `scripts\replace-hardcoded-colors.ps1` (ps1, 32 lines)
- `scripts\replace-typography-fontsizes.ps1` (ps1, 46 lines)
- `scripts\security-test-dsh-orders.ts` (ts, 166 lines)
- `scripts\setup-observability.js` (js, 221 lines)
- `scripts\start-service.js` (js, 67 lines)
- `scripts\stop-services.js` (js, 52 lines)

## ❌ NOT Referenced in package.json (257)

- `scripts\add_final_70_operations.py` *(referenced by 1 other script(s))*
- `scripts\add_missing_openapi_simple.ps1`
- `scripts\add_missing_operations_to_universe.ps1`
- `scripts\add_operations_to_oas.py`
- `scripts\add_operations_to_openapi.ps1`
- `scripts\add_operations_to_reach_70.py`
- `scripts\add_top_50_routes_to_oas.py`
- `scripts\add_traces_operations_to_universe.ps1`
- `scripts\add_traces_to_universe.ps1`
- `scripts\advanced-matching-improvement.ts`
- `scripts\agent-terminal-diagnostics.ps1`
- `scripts\analyze-backend-only.ts`
- `scripts\analyze-legacy-dirs.ps1`
- `scripts\analyze-openapi-ops-summary.ps1`
- `scripts\analyze-ops-exceptions.ps1`
- `scripts\analyze-scripts-usage.ts`
- `scripts\analyze_coverage.ps1`
- `scripts\analyze_ia_maps.ps1`
- `scripts\analyze_ia_maps.py`
- `scripts\analyze_repo_structure.ps1` *(referenced by 2 other script(s))*
- `scripts\analyze_surface_coverage.py`
- `scripts\analyze_trace_oas_mapping.py`
- `scripts\analyze_uncovered_operations.ps1`
- `scripts\analyze_universe_duplicates.ps1`
- `scripts\analyze_universe_duplicates.py`
- `scripts\append-ops-from-gaps-wave1-to-master-inventory.ps1`
- `scripts\apply-100-percent-accuracy.ts` *(referenced by 1 other script(s))*
- `scripts\apply-all-design-tokens.ps1` *(referenced by 4 other script(s))*
- `scripts\apply-all-improvements-100-percent.ts`
- `scripts\apply-border-radius-tokens.ps1`
- `scripts\apply-merge-plan.ps1`
- `scripts\apply-priority1-patches.ts`
- `scripts\apply-safe-mappings-20251202.ps1`
- `scripts\apply-shadow-tokens.ps1`
- `scripts\apply-spacing-tokens.ps1`
- `scripts\apply-tokens.js`
- `scripts\apply-typography-tokens.ps1`
- `scripts\apply_normalize_path_fixes.ps1`
- `scripts\apply_traces_universe_fixes.ps1`
- `scripts\apply_universe_only_fixes.ps1`
- `scripts\automate_legacy_move.ps1`
- `scripts\auto_dsh_audit.py`
- `scripts\bootstrap-ops-fix-generic-operation-ids.ps1` *(referenced by 1 other script(s))*
- `scripts\bthwani-agent-fs-test.ps1`
- `scripts\bthwani-agent-git-orchestrator.ps1`
- `scripts\build-all-ops-master-from-sources.ps1`
- `scripts\build-dsh-master-artifacts.ps1`
- `scripts\build-master-contracts-from-sources.ps1`
- `scripts\build-master-openapi.js`
- `scripts\build-operations-universe.py`

*... and 207 more*

## 🗑️  NOT Referenced ANYWHERE (Cleanup Candidates: 225)

- `scripts\add_missing_openapi_simple.ps1` (Other, ps1, 11 lines)
- `scripts\add_missing_operations_to_universe.ps1` (Operations, ps1, 94 lines)
- `scripts\add_operations_to_oas.py` (Operations, py, 214 lines)
- `scripts\add_operations_to_openapi.ps1` (Operations, ps1, 113 lines)
- `scripts\add_operations_to_reach_70.py` (Operations, py, 168 lines)
- `scripts\add_top_50_routes_to_oas.py` (Other, py, 204 lines)
- `scripts\add_traces_operations_to_universe.ps1` (Operations, ps1, 105 lines)
- `scripts\add_traces_to_universe.ps1` (Other, ps1, 68 lines)
- `scripts\advanced-matching-improvement.ts` (Other, ts, 281 lines)
- `scripts\agent-terminal-diagnostics.ps1` (Dev Tools, ps1, 192 lines)
- `scripts\analyze-backend-only.ts` (Analysis, ts, 178 lines)
- `scripts\analyze-legacy-dirs.ps1` (Analysis, ps1, 279 lines)
- `scripts\analyze-openapi-ops-summary.ps1` (Analysis, ps1, 103 lines)
- `scripts\analyze-ops-exceptions.ps1` (Analysis, ps1, 130 lines)
- `scripts\analyze-scripts-usage.ts` (Analysis, ts, 493 lines)
- `scripts\analyze_coverage.ps1` (Analysis, ps1, 44 lines)
- `scripts\analyze_ia_maps.ps1` (Analysis, ps1, 153 lines)
- `scripts\analyze_ia_maps.py` (Analysis, py, 157 lines)
- `scripts\analyze_surface_coverage.py` (Analysis, py, 117 lines)
- `scripts\analyze_trace_oas_mapping.py` (Analysis, py, 193 lines)
- `scripts\analyze_uncovered_operations.ps1` (Analysis, ps1, 90 lines)
- `scripts\analyze_universe_duplicates.ps1` (Analysis, ps1, 153 lines)
- `scripts\analyze_universe_duplicates.py` (Analysis, py, 178 lines)
- `scripts\append-ops-from-gaps-wave1-to-master-inventory.ps1` (Operations, ps1, 188 lines) 🌊wave
- `scripts\apply-all-improvements-100-percent.ts` (Apply/Fix, ts, 394 lines)
- `scripts\apply-border-radius-tokens.ps1` (Apply/Fix, ps1, 108 lines)
- `scripts\apply-merge-plan.ps1` (Apply/Fix, ps1, 233 lines)
- `scripts\apply-priority1-patches.ts` (Apply/Fix, ts, 238 lines)
- `scripts\apply-safe-mappings-20251202.ps1` (Apply/Fix, ps1, 133 lines)
- `scripts\apply-shadow-tokens.ps1` (Apply/Fix, ps1, 137 lines)
- `scripts\apply-spacing-tokens.ps1` (Apply/Fix, ps1, 146 lines)
- `scripts\apply-tokens.js` (Apply/Fix, js, 113 lines)
- `scripts\apply-typography-tokens.ps1` (Apply/Fix, ps1, 97 lines)
- `scripts\apply_normalize_path_fixes.ps1` (Apply/Fix, ps1, 97 lines)
- `scripts\apply_traces_universe_fixes.ps1` (Apply/Fix, ps1, 103 lines)
- `scripts\apply_universe_only_fixes.ps1` (Apply/Fix, ps1, 54 lines)
- `scripts\automate_legacy_move.ps1` (Other, ps1, 519 lines)
- `scripts\auto_dsh_audit.py` (Other, py, 778 lines)
- `scripts\bthwani-agent-fs-test.ps1` (Testing, ps1, 34 lines)
- `scripts\bthwani-agent-git-orchestrator.ps1` (Orchestrator, ps1, 156 lines)
- `scripts\build-all-ops-master-from-sources.ps1` (Build, ps1, 556 lines)
- `scripts\build-dsh-master-artifacts.ps1` (Build, ps1, 158 lines)
- `scripts\build-master-contracts-from-sources.ps1` (Build, ps1, 281 lines)
- `scripts\build-master-openapi.js` (Build, js, 390 lines)
- `scripts\build-operations-universe.py` (Build, py, 299 lines)
- `scripts\build-ops-bucket-from-parity.ps1` (Build, ps1, 230 lines)
- `scripts\build-ops-gaps-wave1-from-bucket.ps1` (Build, ps1, 133 lines) 🌊wave
- `scripts\build-traceability-patch-groups.ps1` (Build, ps1, 153 lines)
- `scripts\build_dsh_artifacts.py` (Build, py, 88 lines)
- `scripts\cache-system.ps1` (Other, ps1, 119 lines)
- `scripts\check-all-ops-full-coverage.ps1` (Validation, ps1, 849 lines)
- `scripts\check-cursor-terminal-health.ps1` (Validation, ps1, 217 lines)
- `scripts\check-main-dashboard.ps1` (Validation, ps1, 328 lines)
- `scripts\check-master-global-consistency.ps1` (Validation, ps1, 306 lines)
- `scripts\check-master-openapi-guard.ps1` (Guards, ps1, 43 lines)
- `scripts\check-master-ops-coverage.ps1` (Validation, ps1, 59 lines)
- `scripts\check-obsolete-reports.ps1` (Validation, ps1, 45 lines)
- `scripts\check-traceability-completeness.ts` (Validation, ts, 162 lines)
- `scripts\check-traceability-health.ps1` (Validation, ps1, 225 lines)
- `scripts\check-versions.ps1` (Validation, ps1, 28 lines)
- `scripts\check_empty_oas_keys.py` (Validation, py, 36 lines)
- `scripts\classify_oas_operations.py` (Operations, py, 200 lines)
- `scripts\classify_unknown_operations.ps1` (Operations, ps1, 181 lines)
- `scripts\cleanup-accidental-files.ps1` (Cleanup, ps1, 21 lines)
- `scripts\cleanup-legacy-dirs.ps1` (Cleanup, ps1, 103 lines)
- `scripts\cleanup-master-openapi.ps1` (Cleanup, ps1, 47 lines)
- `scripts\cleanup-pnpm-locks.ps1` (Cleanup, ps1, 54 lines)
- `scripts\cleanup-root_full_master_universe-node_modules.ps1` (Cleanup, ps1, 97 lines)
- `scripts\cleanup_artifacts_final_build.ps1` (Cleanup, ps1, 124 lines)
- `scripts\cleanup_artifacts_simple.ps1` (Cleanup, ps1, 53 lines)
- `scripts\cleanup_contracts_duplicates.ps1` (Cleanup, ps1, 127 lines)
- `scripts\cleanup_registry_duplicates.ps1` (Cleanup, ps1, 125 lines)
- `scripts\cleanup_root_files.ps1` (Cleanup, ps1, 228 lines)
- `scripts\complete_70_coverage.py` (Other, py, 207 lines)
- `scripts\complete_auto_cleanup.ps1` (Cleanup, ps1, 193 lines)
- `scripts\complete_openapi_coverage.ps1` (Other, ps1, 84 lines)
- `scripts\comprehensive-all-services-analysis.ts` (Analysis, ts, 687 lines)
- `scripts\comprehensive-deep-analysis.ts` (Analysis, ts, 642 lines)
- `scripts\comprehensive-repo-analysis.ts` (Analysis, ts, 399 lines)
- `scripts\comprehensive-validation-100-percent.py` (Other, py, 363 lines)
- `scripts\comprehensive_dashboard_analysis.py` (Analysis, py, 432 lines)
- `scripts\create_clean_openapi.py` (Other, py, 91 lines)
- `scripts\create_final_dashboard_files.py` (Other, py, 562 lines)
- `scripts\create_final_readmes.py` (Other, py, 406 lines)
- `scripts\create_individual_dashboard_files.py` (Other, py, 514 lines)
- `scripts\cursor-agent-full-hard-reset.ps1` (Dev Tools, ps1, 141 lines)
- `scripts\cursor-agent-hard-reset.ps1` (Dev Tools, ps1, 83 lines)
- `scripts\cursor-agent-terminal-health.ps1` (Monitoring, ps1, 139 lines)
- `scripts\debug-ops.js` (Operations, js, 41 lines)
- `scripts\deduplicate-trace-table.js` (Other, js, 30 lines)
- `scripts\deep-repo-analysis.ts` (Analysis, ts, 393 lines)
- `scripts\deploy-production-all-services.ps1` (Deployment, ps1, 300 lines)
- `scripts\deploy-production-all-services.sh` (Deployment, sh, 275 lines)
- `scripts\deploy-production.ps1` (Deployment, ps1, 117 lines)
- `scripts\deploy-production.sh` (Deployment, sh, 89 lines)
- `scripts\do-commit-now.ps1` (Git Utilities, ps1, 81 lines)
- `scripts\document_177_missing_oas_operations.py` (Operations, py, 248 lines)
- `scripts\enforce_dsh_hard_gates.py` (Other, py, 127 lines)
- `scripts\execute_legacy_file_moves.ps1` (Other, ps1, 184 lines)
- `scripts\expand_ia_map.ps1` (Other, ps1, 127 lines)
- `scripts\extract-backend-routes-enhanced.py` (Extraction, py, 304 lines)
- `scripts\extract-backend-routes.py` (Extraction, py, 276 lines)
- `scripts\extract-background-operations-comprehensive.py` (Extraction, py, 351 lines)
- `scripts\extract-background-operations.py` (Extraction, py, 390 lines)
- `scripts\extract-dashboard-actions-comprehensive.py` (Extraction, py, 337 lines)
- `scripts\extract-dashboard-actions.py` (Extraction, py, 421 lines)
- `scripts\extract-frontend-routes-comprehensive.py` (Extraction, py, 367 lines)
- `scripts\extract-frontend-routes.py` (Extraction, py, 341 lines)
- `scripts\extract-openapi-operations-comprehensive.py` (Extraction, py, 293 lines)
- `scripts\extract-openapi-operations.py` (Extraction, py, 321 lines)
- `scripts\extract_openapi_operations_simple.py` (Extraction, py, 65 lines)
- `scripts\fast_analysis.ps1` (Analysis, ps1, 27 lines)
- `scripts\file_classifier.ps1` (Other, ps1, 215 lines)
- `scripts\final_100_percent_cleanup_complete.ps1` (Cleanup, ps1, 261 lines)
- `scripts\final_70_coverage_push.py` (Other, py, 200 lines)
- `scripts\final_celebration.ps1` (Other, ps1, 50 lines)
- `scripts\final_gap_resolution.ps1` (Other, ps1, 80 lines)
- `scripts\final_push_to_70.py` (Other, py, 183 lines)
- `scripts\final_ssot_approval.ps1` (SSOT/Master, ps1, 192 lines)
- `scripts\find-trace-mismatches.js` (Other, js, 74 lines)
- `scripts\find_missing_apis.ps1` (Other, ps1, 37 lines)
- `scripts\fix-exact-optional-properties.js` (Apply/Fix, js, 122 lines)
- `scripts\fix-fetch-violations.js` (Apply/Fix, js, 139 lines)
- `scripts\fix-master-openapi-fin-subscription.ps1` (Apply/Fix, ps1, 275 lines)
- `scripts\fix-ops-master-and-surfaces.ps1` (Apply/Fix, ps1, 234 lines)
- `scripts\fix-remaining-fetch-violations.js` (Apply/Fix, js, 115 lines)
- `scripts\fix-stepup-and-shared.ps1` (Apply/Fix, ps1, 147 lines)
- `scripts\fix-syntax-errors.js` (Apply/Fix, js, 90 lines)
- `scripts\fix-traceability-screen-ids.ts` (Apply/Fix, ts, 210 lines)
- `scripts\generate-complete-routes-documentation.ts` (Generation, ts, 386 lines)
- `scripts\generate-detailed-surface-breakdown.ts` (Generation, ts, 406 lines)
- `scripts\generate-placeholder-clients.ts` (Generation, ts, 113 lines)
- `scripts\generate_complete_statistics.ps1` (Generation, ps1, 248 lines)
- `scripts\generate_dsh_openapi.py` (Generation, py, 344 lines)
- `scripts\generate_explainar.py` (Generation, py, 111 lines)
- `scripts\generate_monthly_audit.ps1` (Generation, ps1, 170 lines)
- `scripts\generate_oas_surfaces_parity.py` (Generation, py, 231 lines)
- `scripts\generate_oas_trace_parity.py` (Generation, py, 246 lines)
- `scripts\git-ensure-main-linked.ps1` (Other, ps1, 72 lines)
- `scripts\git-link-only-main.ps1` (Other, ps1, 74 lines)
- `scripts\git-mv-terminal-root-diag.broken-20251205_083410.ps1` (Dev Tools, ps1, 251 lines) 🚫broken
- `scripts\git-mv-terminal-root-diag.ps1` (Dev Tools, ps1, 99 lines)
- `scripts\guard-idempotency.ts` (Guards, ts, 230 lines)
- `scripts\guard-lock-files.ps1` (Guards, ps1, 35 lines)
- `scripts\guard-logging-no-pii.ts` (Guards, ts, 236 lines)
- `scripts\guard-master-contracts-ops.ps1` (Guards, ps1, 241 lines)
- `scripts\guard-webhook-hmac.ts` (Guards, ts, 286 lines)
- `scripts\guards\chat_privacy_check.js` (Validation, js, 129 lines)
- `scripts\guards\contracts-integrity-guard.js` (Guards, js, 327 lines)
- `scripts\guards\escrow_flows_check.js` (Validation, js, 112 lines)
- `scripts\guards\ia-map-location-guard.ps1` (Guards, ps1, 175 lines)
- `scripts\guards\idempotency_header_check.js` (Validation, js, 110 lines)
- `scripts\guards\ledger_invariants_check.js` (Validation, js, 88 lines)
- `scripts\guards\legacy_files_guard.js` (Guards, js, 169 lines)
- `scripts\guards\master-files-location-guard.ps1` (Guards, ps1, 153 lines)
- `scripts\guards\parse_guards_md.py` (Guards, py, 294 lines)
- `scripts\guards\perf_probe_arb.js` (Other, js, 139 lines)
- `scripts\guards\repo-structure-guard-simple.ps1` (Guards, ps1, 15 lines)
- `scripts\guards\repo-structure-guard.ps1` (Guards, ps1, 187 lines)
- `scripts\guards\reports_naming_guard.js` (Guards, js, 219 lines)
- `scripts\guards\stepup_rbac_check.js` (Validation, js, 96 lines)
- `scripts\guards\sync-inventory-from-registry.ts` (Other, ts, 280 lines)
- `scripts\guards\TYPES\guard-issue.types.ts` (Guards, ts, 98 lines)
- `scripts\guards\validate-platform-state.ts` (Other, ts, 357 lines)
- `scripts\guard_guidancefiles.py` (Guards, py, 75 lines)
- `scripts\guard_openapi.mjs` (Guards, mjs, 128 lines)
- `scripts\guard_secrets.mjs` (Guards, mjs, 103 lines)
- `scripts\guard_web_surfaces.py` (Guards, py, 100 lines)
- `scripts\improve_trace_coverage.py` (Other, py, 203 lines)
- `scripts\init-master-ops-inventory.ps1` (Operations, ps1, 86 lines)
- `scripts\inspect-latest-traceability-patch.ps1` (Testing, ps1, 155 lines)
- `scripts\inspect-master-ops-inventory.ps1` (Operations, ps1, 78 lines)
- `scripts\inspect-master-ops-registry.ps1` (Operations, ps1, 144 lines)
- `scripts\link-operations-screens.py` (Operations, py, 217 lines)
- `scripts\master-universe-deep-check.ps1` (Validation, ps1, 211 lines)
- `scripts\merge-trace-additions.js` (Other, js, 69 lines)
- `scripts\merge-traceability-patch.ps1` (Other, ps1, 145 lines)
- `scripts\merge_backend_additions_to_traces.ps1` (Other, ps1, 68 lines)
- `scripts\normalize_paths_for_parity.ps1` (Other, ps1, 68 lines)
- `scripts\ops-coverage-and-sync.ps1` (Operations, ps1, 318 lines)
- `scripts\ops-fix-generic-operation-ids.ps1` (Apply/Fix, ps1, 167 lines)
- `scripts\ops-universe-normalize-service-codes.ps1` (Operations, ps1, 149 lines)
- `scripts\ops-universe-normalize-surfaces.ps1` (Operations, ps1, 148 lines)
- `scripts\ops-universe-traces-deep-scan.ps1` (Operations, ps1, 239 lines)
- `scripts\ops_full_analyze_exceptions.py` (Analysis, py, 145 lines)
- `scripts\orchestrator\analysis\full-root-analysis.ps1` (Analysis, ps1, 113 lines)
- `scripts\orchestrator\analysis\reverse-logical-technical.ps1` (Other, ps1, 109 lines)
- `scripts\orchestrator\analysis\snapshot-generator.ps1` (Other, ps1, 133 lines)
- `scripts\orchestrator\blol\business-logic-graph.ps1` (Other, ps1, 175 lines)
- `scripts\orchestrator\blol\missing-logic-validator.ps1` (Other, ps1, 54 lines)
- `scripts\orchestrator\core\approval-gates.ps1` (Other, ps1, 102 lines)
- `scripts\orchestrator\core\config-loader.ps1` (Other, ps1, 108 lines)
- `scripts\orchestrator\core\git-helpers.ps1` (Other, ps1, 161 lines)
- `scripts\orchestrator\core\governance.ps1` (Other, ps1, 90 lines)
- `scripts\orchestrator\core\logging.ps1` (Other, ps1, 67 lines)
- `scripts\orchestrator\core\tree-validator.ps1` (Other, ps1, 167 lines)
- `scripts\orchestrator\dependencies\dependency-scanner.ps1` (Other, ps1, 103 lines)
- `scripts\orchestrator\dependencies\version-conflict-detector.ps1` (Other, ps1, 59 lines)
- `scripts\orchestrator\naming\lifecycle-handler.ps1` (Other, ps1, 216 lines)
- `scripts\orchestrator\naming\name-index-manager.ps1` (Other, ps1, 93 lines)
- `scripts\orchestrator\naming\naming-enforcer.ps1` (Other, ps1, 91 lines)
- `scripts\orchestrator\reports\report-manager.ps1` (Other, ps1, 73 lines)
- `scripts\orchestrator\reports\report-purger.ps1` (Other, ps1, 58 lines)
- `scripts\orchestrator\ssot\master-files-manager.ps1` (SSOT/Master, ps1, 122 lines)
- `scripts\orchestrator\ssot\ssot-validator.ps1` (SSOT/Master, ps1, 196 lines)
- `scripts\orchestrator\uiux\ui-consistency-checker.ps1` (Validation, ps1, 251 lines)
- `scripts\performance-monitor.ps1` (Testing, ps1, 39 lines)
- `scripts\quick_analysis.ps1` (Analysis, ps1, 78 lines)
- `scripts\remove-venv.ps1` (Other, ps1, 44 lines)
- `scripts\repo-orchestrator.ps1` (Orchestrator, ps1, 3051 lines)
- `scripts\run_ssot_monitoring.bat` (Monitoring, bat, 79 lines)
- `scripts\sanitize-master-ops-delete-plan.ps1` (Operations, ps1, 55 lines)
- `scripts\ssot_automated_maintenance.ps1` (SSOT/Master, ps1, 270 lines)
- `scripts\ssot_monitoring.ps1` (Monitoring, ps1, 36 lines)
- `scripts\ssot_monthly_monitoring.ps1` (Monitoring, ps1, 135 lines)
- `scripts\temp-commit.ps1` (Git Utilities, ps1, 19 lines) 📝temp
- `scripts\test-dsh-wlt-integration.ts` (Testing, ts, 228 lines)
- `scripts\test-wallet-ledger-integration-100.ts` (Testing, ts, 243 lines)
- `scripts\test-wallet-ledger-integration.ts` (Testing, ts, 125 lines)
- `scripts\verify-and-improve-coverage.ts` (Validation, ts, 218 lines)
- `scripts\verify-data-accuracy.ts` (Validation, ts, 181 lines)
- `scripts\verify-oas-metadata.ps1` (Validation, ps1, 119 lines)
- `scripts\WAVE2_COMPLETE_DEEP_EXECUTION.ps1` (Other, ps1, 233 lines) 🌊wave
- `scripts\WAVE2_EXECUTION_SCRIPT.ps1` (Other, ps1, 186 lines) 🌊wave
- `scripts\waves_14_20_complete_analysis.ps1` (Analysis, ps1, 534 lines) 🌊wave

## 🚫 Broken Scripts (1)

- `scripts\git-mv-terminal-root-diag.broken-20251205_083410.ps1`

## 📝 Temp Scripts (1)

- `scripts\temp-commit.ps1`

## 🏁 Final Scripts (0) - Likely One-Time Execution


## 🌊 Wave Scripts (5) - Project Phases

- `scripts\append-ops-from-gaps-wave1-to-master-inventory.ps1` (Operations)
- `scripts\build-ops-gaps-wave1-from-bucket.ps1` (Build)
- `scripts\WAVE2_COMPLETE_DEEP_EXECUTION.ps1` (Other)
- `scripts\WAVE2_EXECUTION_SCRIPT.ps1` (Other)
- `scripts\waves_14_20_complete_analysis.ps1` (Analysis)

## 🔄 Duplicate Patterns (12)

### Pattern: `analyze_ia_maps` (2 files)
- `scripts\analyze_ia_maps.ps1`
- `scripts\analyze_ia_maps.py`

### Pattern: `analyze_universe_duplicates` (2 files)
- `scripts\analyze_universe_duplicates.ps1`
- `scripts\analyze_universe_duplicates.py`

### Pattern: `build-master-openapi` (2 files)
- `scripts\build-master-openapi.js`
- `scripts\build-master-openapi.ts`

### Pattern: `deploy-production-all-services` (2 files)
- `scripts\deploy-production-all-services.ps1`
- `scripts\deploy-production-all-services.sh`

### Pattern: `deploy-production` (2 files)
- `scripts\deploy-production.ps1`
- `scripts\deploy-production.sh`

### Pattern: `extract-backend-routes` (2 files)
- `scripts\extract-backend-routes-enhanced.py`
- `scripts\extract-backend-routes.py`

### Pattern: `extract-background-operations` (2 files)
- `scripts\extract-background-operations-comprehensive.py`
- `scripts\extract-background-operations.py`

### Pattern: `extract-dashboard-actions` (2 files)
- `scripts\extract-dashboard-actions-comprehensive.py`
- `scripts\extract-dashboard-actions.py`

### Pattern: `extract-frontend-routes` (2 files)
- `scripts\extract-frontend-routes-comprehensive.py`
- `scripts\extract-frontend-routes.py`

### Pattern: `extract-openapi-operations` (2 files)
- `scripts\extract-openapi-operations-comprehensive.py`
- `scripts\extract-openapi-operations.py`

### Pattern: `repo-structure-guard` (2 files)
- `scripts\guards\repo-structure-guard-simple.ps1`
- `scripts\guards\repo-structure-guard.ps1`

### Pattern: `pre-deployment-validation` (2 files)
- `scripts\pre-deployment-validation.ps1`
- `scripts\pre-deployment-validation.sh`


## 💡 Recommendations

### High Priority Cleanup (Safe to Remove)

- ❌ `scripts\git-mv-terminal-root-diag.broken-20251205_083410.ps1` - BROKEN
- ❌ `scripts\temp-commit.ps1` - TEMP

### Medium Priority (Review & Archive)


### Keep (Active Scripts)

Total active scripts: 66
