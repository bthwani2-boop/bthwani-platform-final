# Script للتحقق من Commit
$status = git status --porcelain
$log = git log --oneline -1

Write-Output "=== Git Status ===" | Out-File -FilePath commit-verification.txt -Encoding UTF8
Write-Output $status | Out-File -FilePath commit-verification.txt -Append -Encoding UTF8
Write-Output "`n=== Last Commit ===" | Out-File -FilePath commit-verification.txt -Append -Encoding UTF8
Write-Output $log | Out-File -FilePath commit-verification.txt -Append -Encoding UTF8

Get-Content commit-verification.txt
