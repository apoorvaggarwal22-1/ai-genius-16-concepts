param(
    [string]$RepoName = "ai-genius-16-concepts",
    [ValidateSet("public", "private")]
    [string]$Visibility = "public"
)

$ErrorActionPreference = "Stop"
$env:GH_TOKEN = ""
$env:GITHUB_TOKEN = ""
Set-Location $PSScriptRoot

Write-Host "Checking active GitHub CLI account..." -ForegroundColor Cyan
$userJson = gh api user | ConvertFrom-Json
$login = $userJson.login
$plan  = $userJson.plan.name

Write-Host "Currently signed into GitHub as: $login (plan: $plan)" -ForegroundColor Yellow

if ($login -like "*_microsoft" -or $plan -eq "emu_user") {
    Write-Host ""
    Write-Host "NOTE: '$login' is a corporate Enterprise Managed User (EMU), which blocks personal GitHub Pages." -ForegroundColor Magenta
    Write-Host "To switch to your personal GitHub.com account safely (no tokens shared in chat!), run:" -ForegroundColor Green
    Write-Host "    gh auth login -h github.com -p https -w" -ForegroundColor White
    Write-Host "    gh auth switch -u <your-personal-github-username>" -ForegroundColor White
    Write-Host "Then re-run:  .\publish-to-github.ps1" -ForegroundColor Green
    exit 0
}

Write-Host "Creating repository $login/$RepoName ($Visibility) and pushing main..." -ForegroundColor Cyan
gh repo create "$login/$RepoName" --$Visibility --source=. --remote=origin --push

Write-Host "Enabling GitHub Pages (GitHub Actions workflow deployment)..." -ForegroundColor Cyan
try {
    gh api -X POST "repos/$login/$RepoName/pages" -f build_type="workflow" | Out-Null
} catch {
    gh api -X PUT "repos/$login/$RepoName/pages" -f build_type="workflow" | Out-Null
}

Write-Host ""
Write-Host "SUCCESS! GitHub Actions is deploying your live interactive textbook now!" -ForegroundColor Green
Write-Host "Repo URL : https://github.com/$login/$RepoName" -ForegroundColor White
Write-Host "Live Site: https://$login.github.io/$RepoName/" -ForegroundColor Cyan
