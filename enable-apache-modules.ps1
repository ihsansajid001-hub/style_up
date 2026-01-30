# PowerShell script to enable Apache modules
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Enabling Apache Modules for CORS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$httpdConf = "C:\xampp\apache\conf\httpd.conf"

if (-not (Test-Path $httpdConf)) {
    Write-Host "ERROR: httpd.conf not found at $httpdConf" -ForegroundColor Red
    Write-Host "Please check your XAMPP installation path" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "Reading httpd.conf..." -ForegroundColor Yellow

# Read the file
$content = Get-Content $httpdConf -Raw

# Check and enable mod_headers
if ($content -match "#LoadModule headers_module") {
    Write-Host "mod_headers is DISABLED - Enabling it..." -ForegroundColor Yellow
    $content = $content -replace "#LoadModule headers_module", "LoadModule headers_module"
    $changed = $true
} elseif ($content -match "LoadModule headers_module") {
    Write-Host "mod_headers is already ENABLED" -ForegroundColor Green
} else {
    Write-Host "WARNING: Could not find mod_headers line" -ForegroundColor Red
}

# Check and enable mod_rewrite
if ($content -match "#LoadModule rewrite_module") {
    Write-Host "mod_rewrite is DISABLED - Enabling it..." -ForegroundColor Yellow
    $content = $content -replace "#LoadModule rewrite_module", "LoadModule rewrite_module"
    $changed = $true
} elseif ($content -match "LoadModule rewrite_module") {
    Write-Host "mod_rewrite is already ENABLED" -ForegroundColor Green
} else {
    Write-Host "WARNING: Could not find mod_rewrite line" -ForegroundColor Red
}

# Save if changes were made
if ($changed) {
    Write-Host ""
    Write-Host "Backing up original file..." -ForegroundColor Yellow
    Copy-Item $httpdConf "$httpdConf.backup" -Force
    
    Write-Host "Saving changes..." -ForegroundColor Yellow
    Set-Content $httpdConf $content -NoNewline
    
    Write-Host ""
    Write-Host "SUCCESS: Modules enabled!" -ForegroundColor Green
    Write-Host "Backup saved to: $httpdConf.backup" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Now restarting Apache..." -ForegroundColor Yellow
    
    # Restart Apache
    Stop-Service Apache2.4 -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
    Start-Service Apache2.4 -ErrorAction SilentlyContinue
    
    if ($?) {
        Write-Host "Apache restarted successfully!" -ForegroundColor Green
    } else {
        Write-Host "Could not restart Apache service automatically" -ForegroundColor Yellow
        Write-Host "Please restart Apache manually using XAMPP Control Panel" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "No changes needed - modules already enabled" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Done! Test your app at http://localhost:5173" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
pause
