# Universal Progress Guard - Test Suite

## Overview

This test suite validates all functionality of the Universal Progress Guard system (`Orc.Progress.ps1`).

## Running the Tests

```powershell
pwsh scripts/orchestrator/core/test-Orc.Progress.ps1
```

## Test Coverage

The test suite includes 9 test categories covering 13 individual tests:

### Test 1: Reset Progress State
- Verifies that `Reset-OrcTaskProgress` clears the progress file correctly

### Test 2: Start Progress Session
- Verifies that `Start-OrcTaskProgress` initializes a session with correct parameters
- Checks that progress file is created with proper structure

### Test 3: Update Progress
- Tests progress updates at 25%, 50%, and 75%
- Verifies that current units and percentage are calculated correctly

### Test 4: ETA Calculation
- Verifies that Estimated Time Remaining (ETA) is calculated
- Checks that elapsed time is tracked correctly

### Test 5: Complete Progress (Success)
- Tests successful completion of a progress session
- Verifies that status is set to "Completed" and percent is 100%

### Test 6: Complete Progress (Failed)
- Tests failed completion of a progress session
- Verifies that status is set to "Failed" and saved to file

### Test 7: Edge Cases
- **Update Without Start**: Verifies graceful handling when updating without starting
- **Start With Zero Units**: Verifies that zero units defaults to 1
- **Update Beyond Total**: Verifies that progress is capped at 100%

### Test 8: File Persistence
- Verifies that progress state is correctly saved to JSON file
- Checks that file content matches in-memory state

### Test 9: Simulated Real-World Scenario
- Simulates processing 100 items with periodic updates
- Tests complete workflow from start to finish
- Verifies ETA calculation with real processing time

## Expected Output

When all tests pass, you should see:

```
========================================
Test Summary
========================================

Total Tests: 13
Passed: 13
Failed: 0

✅ All tests passed!
```

## Test Results Interpretation

- **PASS**: Test completed successfully
- **FAIL**: Test failed - check error message for details

## Troubleshooting

### If tests fail:

1. **Check dependencies**: Ensure `logging.ps1` is available and loads correctly
2. **Check file permissions**: Ensure write access to `registry/orchestrator/state/progress/`
3. **Check PowerShell version**: Requires PowerShell Core (pwsh) 7.0+

### Common Issues:

- **"Progress file not found"**: Directory may not exist - test should create it automatically
- **"ETA not calculated"**: May occur if processing is too fast (< 1 second) - this is normal for fast operations
- **"Status not set correctly"**: Check that `Complete-OrcTaskProgress` is called with correct status

## Integration with CI/CD

This test can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Test Progress Guard
  run: pwsh scripts/orchestrator/core/test-Orc.Progress.ps1
```

## Manual Testing

For manual testing of specific scenarios:

```powershell
# Load modules
. scripts/orchestrator/core/logging.ps1
. scripts/orchestrator/core/Orc.Progress.ps1

# Test scenario
Start-OrcTaskProgress -TaskId "MANUAL_TEST" -Name "Manual Test" -Mode "ANALYZE" -TotalUnits 10
Update-OrcTaskProgress -CurrentUnits 5
$progress = Get-OrcTaskProgress
$progress | ConvertTo-Json
Complete-OrcTaskProgress -Status "Completed"
```

