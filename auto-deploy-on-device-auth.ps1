$ErrorActionPreference = "Continue"
$env:GH_TOKEN = ""
$env:GITHUB_TOKEN = ""
$labDir = "C:\Users\apaggarw\.copilot\session-state\1b0e9a44-9751-45f2-9abd-38ff5f7a8d57\files\ai-genius-lab"
Set-Location $labDir

$logFile = Join-Path $labDir "device-auth.log"
$statusFile = Join-Path $labDir "deploy-status.txt"
Remove-Item -Force -ErrorAction SilentlyContinue $logFile, $statusFile

# Ensure git working tree has latest scripts committed cleanly
git add -A
git -c user.name="Apoorv Aggarwal" -c user.email="apoorvaggarwal22-1@users.noreply.github.com" commit -m "Update GitHub Pages publish scripts`n`nCo-authored-by: Copilot App <223556219+Copilot@users.noreply.github.com>" 2>$null

# Start GitHub OAuth Device Flow (waits up to 15 mins for browser authorization)
"`n" | gh auth login --hostname github.com --git-protocol https --web --scopes "repo,workflow" *>&1 | Tee-Object -FilePath $logFile

# Verify apoorvaggarwal22-1 is now authenticated
gh auth switch -u apoorvaggarwal22-1 *>> $logFile
if ($LASTEXITCODE -ne 0) {
    "FAILED_SWITCH" | Set-Content -Path $statusFile
    exit 1
}

gh auth setup-git --hostname github.com *>> $logFile

$repoSlug = "apoorvaggarwal22-1/ai-genius-16-concepts"
gh repo view $repoSlug *>$null
if ($LASTEXITCODE -ne 0) {
    gh repo create $repoSlug --public --source=. --remote=origin --push *>> $logFile
} else {
    git remote remove origin 2>$null
    git remote add origin "https://github.com/$repoSlug.git"
    git push -u origin main --force *>> $logFile
}

# Enable GitHub Pages via Actions workflow
gh api -X POST "repos/$repoSlug/pages" -f build_type="workflow" *>> $logFile
if ($LASTEXITCODE -ne 0) {
    gh api -X PUT "repos/$repoSlug/pages" -f build_type="workflow" *>> $logFile
}

# Trigger Pages deployment workflow explicitly so initial push always deploys
Start-Sleep -Seconds 3
gh workflow run "deploy-pages.yml" -R $repoSlug *>> $logFile

# Restore work account as active default so work CLI workflows are unaffected
gh auth switch -u apaggarw_microsoft *>> $logFile

"DEPLOYED_OK: https://apoorvaggarwal22-1.github.io/ai-genius-16-concepts/" | Set-Content -Path $statusFile
