# Enable MySQL extensions in XAMPP php.ini

$phpIniPath = "C:\xampp\php\php.ini"

if (Test-Path $phpIniPath) {
    Write-Host "Found php.ini at $phpIniPath" -ForegroundColor Green
    
    # Create backup
    $backupPath = "$phpIniPath.backup_$(Get-Date -Format 'yyyyMMdd_HHmmss')"
    Copy-Item $phpIniPath $backupPath
    Write-Host "Backup created: $backupPath" -ForegroundColor Cyan
    
    # Read content
    $content = Get-Content $phpIniPath -Raw
    
    # Enable pdo_mysql
    if ($content -match ";extension=pdo_mysql") {
        $content = $content -replace ";extension=pdo_mysql", "extension=pdo_mysql"
        Write-Host "Enabled pdo_mysql" -ForegroundColor Green
    } else {
        Write-Host "pdo_mysql already enabled" -ForegroundColor Yellow
    }
    
    # Enable mysqli
    if ($content -match ";extension=mysqli") {
        $content = $content -replace ";extension=mysqli", "extension=mysqli"
        Write-Host "Enabled mysqli" -ForegroundColor Green
    } else {
        Write-Host "mysqli already enabled" -ForegroundColor Yellow
    }
    
    # Save changes
    Set-Content $phpIniPath $content -NoNewline
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "PHP extensions enabled!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "IMPORTANT: You MUST restart Apache now!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Open XAMPP Control Panel" -ForegroundColor White
    Write-Host "2. Click 'Stop' on Apache" -ForegroundColor White
    Write-Host "3. Wait 2 seconds" -ForegroundColor White
    Write-Host "4. Click 'Start' on Apache" -ForegroundColor White
    Write-Host ""
    
} else {
    Write-Host "php.ini not found at $phpIniPath" -ForegroundColor Red
    Write-Host "Please make sure XAMPP is installed correctly." -ForegroundColor Red
}
