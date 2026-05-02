# Quick Setup Script for Claude Code with OpenRouter on Windows
# Run this in PowerShell as Administrator

Write-Host "Claude Code + OpenRouter Setup for Windows" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Install Claude Code
Write-Host "Step 1: Installing Claude Code..." -ForegroundColor Yellow
irm https://claude.ai/install.ps1 | iex

Write-Host ""
Write-Host "Step 2: Setting up PowerShell Profile..." -ForegroundColor Yellow

# Create profile if it doesn't exist
if (!(Test-Path -Path $PROFILE)) {
    New-Item -ItemType File -Path $PROFILE -Force | Out-Null
}

# Add environment variables to profile
$profileContent = @"

# ===== OpenRouter Configuration for Claude Code =====
`$env:OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY"
`$env:ANTHROPIC_BASE_URL = "https://openrouter.ai/api"
`$env:ANTHROPIC_AUTH_TOKEN = `$env:OPENROUTER_API_KEY
`$env:ANTHROPIC_API_KEY = ""

# ===== Model Configuration =====
`$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "qwen/qwen-plus"
`$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "qwen/qwen-plus"
`$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "qwen/qwen-plus"
`$env:CLAUDE_CODE_SUBAGENT_MODEL = "qwen/qwen-plus"

Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green
"@

# Append to profile
Add-Content -Path $PROFILE -Value $profileContent

Write-Host "✓ Profile updated at: $PROFILE" -ForegroundColor Green
Write-Host ""
Write-Host "Step 3: IMPORTANT - Restart PowerShell" -ForegroundColor Cyan
Write-Host "Close this PowerShell window completely and open a new one." -ForegroundColor Yellow
Write-Host ""
Write-Host "Step 4: Verify Setup" -ForegroundColor Yellow
Write-Host "Run these commands in the new PowerShell:" -ForegroundColor Cyan
Write-Host "  1. claude --version" -ForegroundColor White
Write-Host "  2. cd 'd:\clode code projects\api tester apps'" -ForegroundColor White
Write-Host "  3. claude" -ForegroundColor White
Write-Host "  4. /status (inside Claude Code)" -ForegroundColor White
Write-Host ""
Write-Host "Setup complete! Restart PowerShell now." -ForegroundColor Green
