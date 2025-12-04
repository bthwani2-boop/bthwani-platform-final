param(
    [string]$RepoRoot = "",
    [string]$GitRemoteUrl = "https://github.com/bthwani2-boop/bthwani-platform.git",
    [string]$MainBranch = "main"
)

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "  BThwani - Ensure local main is linked to origin/main"
Write-Host "  RepoRoot     : $RepoRoot"
Write-Host "  GitRemoteUrl : $GitRemoteUrl"
Write-Host "  MainBranch   : $MainBranch"
Write-Host "  Time         : $(Get-Date)"
Write-Host "============================================================"

Set-Location $RepoRoot

# 1) تأكد أن git متهيّئ
if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
    Write-Host "[1] ERROR: This folder is not a git repository (.git not found)." -ForegroundColor Red
    Write-Host "    Run 'git init' manually if this is a new repo."
    return
} else {
    Write-Host "[1] .git folder detected. OK." -ForegroundColor Green
}

# 2) تأكد من وجود الفرع main محليًا
Write-Host "[2] Checking if branch '$MainBranch' exists locally ..."
$branches = git branch --list $MainBranch

if (-not $branches -or $branches.Trim() -eq "") {
    Write-Host "    Branch '$MainBranch' does not exist locally. Creating it from current HEAD ..." -ForegroundColor Yellow
    git branch $MainBranch
} else {
    Write-Host "    Branch '$MainBranch' already exists." -ForegroundColor Green
}

# 3) تجهيز remote origin
Write-Host "[3] Checking remote 'origin' ..."
$remotes = git remote -v

if (-not $remotes -or -not ($remotes -match "origin")) {
    Write-Host "    No origin remote found. Adding origin => $GitRemoteUrl"
    git remote add origin $GitRemoteUrl
} else {
    Write-Host "    origin remote already exists:" -ForegroundColor Cyan
    $remotes
}

# 4) التحويل إلى main
Write-Host "[4] Switching to '$MainBranch' ..."
git checkout $MainBranch

# 5) محاولة السحب من origin/main (لو موجود)
Write-Host "[5] Trying to pull from origin/$MainBranch (if exists) ..."
try {
    git pull origin $MainBranch
} catch {
    Write-Host "    Warning: Could not pull origin/$MainBranch (maybe it does not exist yet)." -ForegroundColor Yellow
}

# 6) دفع وربط upstream
Write-Host "[6] Pushing '$MainBranch' and setting upstream (origin/$MainBranch) ..."
git push -u origin $MainBranch

Write-Host "============================================================"
Write-Host "  DONE - Local '$MainBranch' is now linked to 'origin/$MainBranch'."
Write-Host "============================================================"
