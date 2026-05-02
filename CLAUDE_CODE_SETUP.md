# Claude Code with OpenRouter - Windows Setup Guide

## Complete Setup for Windows PowerShell

### Step 1: Install Claude Code

Open **PowerShell as Administrator** and run:

```powershell
irm https://claude.ai/install.ps1 | iex
```

This will install the Claude Code CLI tool. Wait for it to complete.

---

### Step 2: Configure Environment Variables for OpenRouter

The best approach on Windows is to set environment variables **permanently** through PowerShell profile.

#### Option A: Using PowerShell Profile (Recommended for Persistence)

1. **Open PowerShell as Administrator** and create/edit your profile:

```powershell
if (!(Test-Path -Path $PROFILE)) {
    New-Item -ItemType File -Path $PROFILE -Force
}
notepad $PROFILE
```

2. **Add these lines to the file:**

```powershell
# OpenRouter Configuration for Claude Code
$env:OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY"
$env:ANTHROPIC_BASE_URL = "https://openrouter.ai/api"
$env:ANTHROPIC_AUTH_TOKEN = $env:OPENROUTER_API_KEY
$env:ANTHROPIC_API_KEY = ""

# Optional: Configure specific models
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "qwen/qwen3.6-plus"
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "qwen/qwen3.6-plus"
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL = "qwen/qwen3.6-plus"
$env:CLAUDE_CODE_SUBAGENT_MODEL = "qwen/qwen3.6-plus"
```

3. **Save the file** (Ctrl+S) and **close** PowerShell completely

4. **Reopen PowerShell** for changes to take effect

---

#### Option B: Set Environment Variables Temporarily (Current Session Only)

If you only want to test for this session, run in PowerShell:

```powershell
$env:OPENROUTER_API_KEY = "YOUR_OPENROUTER_API_KEY"
$env:ANTHROPIC_BASE_URL = "https://openrouter.ai/api"
$env:ANTHROPIC_AUTH_TOKEN = $env:OPENROUTER_API_KEY
$env:ANTHROPIC_API_KEY = ""
```

---

### Step 3: Verify Installation

Open a **new PowerShell window** and test:

```powershell
claude --version
```

You should see a version number (e.g., `claude version 2.x.x`)

---

### Step 4: Test Your OpenRouter Connection

Navigate to your project directory and start Claude Code:

```powershell
cd "d:\clode code projects\api tester apps"
claude
```

Inside Claude Code, verify your connection:

```
/status
```

You should see:
```
Auth token: [your OpenRouter API key]
Anthropic base URL: https://openrouter.ai/api
```

---

### Step 5: Using Claude Code in VS Code

#### Option A: Integrated Terminal (Recommended)

1. Open your project folder in VS Code
2. Open the **Integrated Terminal** (Ctrl + `)
3. Run:
   ```powershell
   claude
   ```
4. Claude Code will start in the terminal

#### Option B: External Terminal

1. Open PowerShell in your project directory
2. Run `claude`
3. Use Claude Code while keeping VS Code open for editing

---

## How to Use Claude Code

### Start a Session
```powershell
cd "your\project\path"
claude
```

### Basic Commands
- **Ask questions**: Just type naturally
  ```
  > Help me optimize this React component
  ```
- **Check status**: See your provider and model
  ```
  /status
  ```
- **View model**: See current model
  ```
  /model
  ```
- **Logout**: Clear cached credentials
  ```
  /logout
  ```

### Example Usage
```
D:\projects\my-app> claude
Claude Code v2.1.96 - Ready!
> I need to add error handling to my API endpoint
[Claude provides code suggestions and implements changes]
```

---

## Troubleshooting

### Issue: "Auth token not found" or "Authentication failed"

**Solution**: Ensure `ANTHROPIC_API_KEY` is **explicitly empty** (not missing):
```powershell
$env:ANTHROPIC_API_KEY = ""
```

### Issue: Environment variables not persisting

**Solution**: 
- Make sure you edited the correct profile: `$PROFILE`
- Completely close PowerShell (including all windows)
- Reopen PowerShell fresh
- Verify with: `$env:ANTHROPIC_BASE_URL` (should show `https://openrouter.ai/api`)

### Issue: "Model not found" with qwen/qwen3.6-plus

**Solution**: Verify the model name is correct on OpenRouter:
- Visit https://openrouter.ai/docs/models
- Find your model and use the exact ID
- Alternative models to try: `anthropic/claude-3.5-sonnet`, `meta-llama/llama-3.1-405b`

### Issue: Claude Code not found after installation

**Solution**:
- Restart PowerShell completely
- Try: `where claude`
- If not found, reinstall: `irm https://claude.ai/install.ps1 | iex`

---

## Important Notes

⚠️ **Security**: 
- Never commit your API key to git
- Store it safely in your PowerShell profile only
- Consider using a `.env` file for project-level settings (though Claude Code doesn't read it automatically)

✅ **Billing**:
- You're billed through OpenRouter credits
- Monitor usage at: https://openrouter.ai/activity
- Each request using your API key will be logged there

✅ **VS Code Integration**:
- Claude Code runs ***alongside*** VS Code, not inside it
- You can use both simultaneously
- Claude Code can modify files in your project, and VS Code will detect the changes

---

## Next Steps

1. Set up your environment variables following Step 2
2. Verify installation with Step 3
3. Test connection with Step 4
4. Start using Claude Code in your VS Code terminal!

Enjoy AI-powered coding! 🚀
