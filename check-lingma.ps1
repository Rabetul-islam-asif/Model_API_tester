$lingmaFile = "$env:USERPROFILE\.lingma\config.json"
if (Test-Path $lingmaFile) {
    Write-Output "Found Lingma config:"
    Get-Content $lingmaFile -Raw
} else {
    Write-Output "No Lingma config found at $lingmaFile"
}

$qwenFile = "$env:USERPROFILE\.qwen\config.json"
if (Test-Path $qwenFile) {
    Write-Output "Found Qwen config:"
    Get-Content $qwenFile -Raw
} else {
    Write-Output "No Qwen config found at $qwenFile"
}
