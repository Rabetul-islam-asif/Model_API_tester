$profilePath = $PROFILE

if (Test-Path $profilePath) {
    # We will read line by line and completely exclude any line connected to Anthropic or OpenRouter
    $lines = Get-Content $profilePath
    $cleanLines = @()
    
    foreach ($line in $lines) {
        if ($line -match "OPENROUTER" -or $line -match "ANTHROPIC" -or $line -match "CLAUDE_CODE_SUBAGENT_MODEL") {
            continue
        }
        $cleanLines += $line
    }
    
    Set-Content -Path $profilePath -Value ($cleanLines -join "`r`n")
    Write-Host "SUCCESS: Completely wiped all OpenRouter and Claude Code variables from your system!" -ForegroundColor Green
} else {
    Write-Host "Your PowerShell Profile is already clean." -ForegroundColor Green
}

# Also forcefully remove the variables from the current running shell just in case
Remove-Item Env:\OPENROUTER_API_KEY -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_BASE_URL -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_AUTH_TOKEN -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_API_KEY -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_MODEL -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_DEFAULT_OPUS_MODEL -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_DEFAULT_SONNET_MODEL -ErrorAction SilentlyContinue
Remove-Item Env:\ANTHROPIC_DEFAULT_HAIKU_MODEL -ErrorAction SilentlyContinue
Remove-Item Env:\CLAUDE_CODE_SUBAGENT_MODEL -ErrorAction SilentlyContinue

Write-Host "Please restart your IDE. Everything is entirely reversed!" -ForegroundColor Yellow
