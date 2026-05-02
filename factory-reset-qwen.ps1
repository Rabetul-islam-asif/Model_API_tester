$appData = $env:APPDATA
$globalStoragePath = Join-Path $appData "Code\User\globalStorage\qwenlm.qwen-code-vscode-ide-companion"

Write-Host "Reverting Qwen Code extension to factory defaults..." -ForegroundColor Yellow

if (Test-Path $globalStoragePath) {
    Remove-Item -Path $globalStoragePath -Recurse -Force
    Write-Host "✓ Successfully wiped custom Qwen settings from Global Storage." -ForegroundColor Green
} else {
    Write-Host "Custom global settings for Qwen not found (might already be clean)." -ForegroundColor Cyan
}

$lingmaFolder = Join-Path $env:USERPROFILE ".lingma"
if (Test-Path $lingmaFolder) {
    Remove-Item -Path $lingmaFolder -Recurse -Force
    Write-Host "✓ Successfully wiped .lingma configuration folder." -ForegroundColor Green
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Factory Reset Complete!" -ForegroundColor Green
Write-Host "Please close this IDE window completely and reopen it." -ForegroundColor White
Write-Host "When Qwen Code restarts, it will use the default official models." -ForegroundColor White
