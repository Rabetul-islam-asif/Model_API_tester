$profilePath = $PROFILE

# Ensure profile file exists
if (!(Test-Path -Path $profilePath)) {
    New-Item -ItemType File -Path $profilePath -Force | Out-Null
}

$content = ""
if (Test-Path $profilePath) {
    $content = Get-Content $profilePath -Raw
}

# Remove any old OpenRouter config to avoid duplicates
if ($content -match '(?s)# ===== OpenRouter Configuration for Claude Code =====.*Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green') {
    $content = $content -replace '(?s)# ===== OpenRouter Configuration for Claude Code =====.*Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green', ''
}

# Add fresh correct config
$newConfig = @"
# ===== OpenRouter Configuration for Claude Code =====
`$env:OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY"
`$env:ANTHROPIC_BASE_URL = "https://openrouter.ai/api"
`$env:ANTHROPIC_AUTH_TOKEN = `$env:OPENROUTER_API_KEY
`$env:ANTHROPIC_API_KEY = ""

# ===== Model Configuration =====
`$env:ANTHROPIC_MODEL = "qwen/qwen-plus"
`$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "qwen/qwen-plus"
`$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "qwen/qwen-plus"
`$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "qwen/qwen-plus"
`$env:CLAUDE_CODE_SUBAGENT_MODEL = "qwen/qwen-plus"

Write-Host "OpenRouter environment variables loaded!" -ForegroundColor Green
"@

Set-Content -Path $profilePath -Value ($content.Trim() + "`r`n`r`n" + $newConfig)
Write-Host "Success! The CORRECT model (qwen-plus) is now saved to your profile." -ForegroundColor Green
