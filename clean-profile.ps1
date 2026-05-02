$profilePath = $PROFILE
if (Test-Path $profilePath) {
    $content = Get-Content $profilePath -Raw
    if ($content -match '(?s)# ===== OpenRouter Configuration for Claude Code =====.*Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green') {
        $newContent = $content -replace '(?s)# ===== OpenRouter Configuration for Claude Code =====.*Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green', ''
        Set-Content -Path $profilePath -Value $newContent.Trim()
        Write-Host "Successfully removed OpenRouter configuration from PowerShell Profile." -ForegroundColor Green
    } else {
        Write-Host "OpenRouter configuration not found in the profile." -ForegroundColor Yellow
    }
} else {
    Write-Host "PowerShell profile does not exist, nothing to clean." -ForegroundColor Yellow
}
