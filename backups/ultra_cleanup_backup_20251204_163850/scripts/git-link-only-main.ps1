param(
    [string]$RepoRoot     = "",
    [string]$GitRemoteUrl = "https://github.com/bthwani2-boop/bthwani-platform.git",
    [string]$MainBranch   = "main"
)

if (-not $RepoRoot -or $RepoRoot.Trim() -eq "") {
    $RepoRoot = (Get-Location).ProviderPath
}

Write-Host "============================================================"
Write-Host "  BThwani - Link ONLY local main -> origin/main"
Write-Host "  RepoRoot     : $RepoRoot"
Write-Host "  GitRemoteUrl : $GitRemoteUrl"
Write-Host "  MainBranch   : $MainBranch"
Write-Host "  Time         : $(Get-Date)"
Write-Host "============================================================"

Set-Location $RepoRoot

# 1) تأكد أن هذا مجلد git (لا يقوم بأي git init)
if (-not (Test-Path (Join-Path $RepoRoot ".git"))) {
    Write-Host "[1] ERROR: This folder is NOT a git repository (.git not found)." -ForegroundColor Red
    Write-Host "    Please run 'git init' or clone the repo before linking main."
    return
} else {
    Write-Host "[1] .git folder detected. OK." -ForegroundColor Green
}

# 2) تأكد أن فرع main موجود محليًا (لا ينشئ أي فرع جديد)
Write-Host "[2] Checking if branch '$MainBranch' exists locally (no creation) ..."
$branchCheck = git branch --list $MainBranch

if (-not $branchCheck -or $branchCheck.Trim() -eq "") {
    Write-Host "    ERROR: Branch '$MainBranch' does NOT exist locally. Aborting without creating any branch." -ForegroundColor Red
    Write-Host "    Create the branch manually first: 'git branch $MainBranch' or 'git checkout -b $MainBranch' then rerun this script."
    return
} else {
    Write-Host "    Branch '$MainBranch' exists locally. OK." -ForegroundColor Green
}

# 3) تجهيز remote origin (لا يلمس أي ريموت آخر)
Write-Host "[3] Checking remote 'origin' ..."
$remotes = git remote -v

if (-not $remotes -or -not ($remotes -match "origin")) {
    Write-Host "    No origin remote found. Adding origin => $GitRemoteUrl"
    git remote add origin $GitRemoteUrl
} else {
    Write-Host "    origin remote already exists:" -ForegroundColor Cyan
    $remotes
}

# 4) التحويل إلى main فقط
Write-Host "[4] Switching to '$MainBranch' ..."
git checkout $MainBranch

# 5) محاولة السحب من origin/main (لو موجود) بدون لمس أي فروع أخرى
Write-Host "[5] Trying to pull from origin/$MainBranch (if it exists) ..."
try {
    git pull origin $MainBranch
} catch {
    Write-Host "    Warning: Could not pull origin/$MainBranch (maybe it does not exist yet on GitHub)." -ForegroundColor Yellow
}

# 6) دفع وربط upstream فقط لـ main
Write-Host "[6] Pushing '$MainBranch' and setting upstream (origin/$MainBranch) ..."
git push -u origin $MainBranch

Write-Host "============================================================"
Write-Host "  DONE - Local '$MainBranch' is now linked ONLY to 'origin/$MainBranch'."
Write-Host "  No other branches were created or modified."
Write-Host "============================================================"
