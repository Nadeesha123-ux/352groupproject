<#
Migration script: migrate-role-to-varchar.ps1
Purpose: Backup DB, modify staff.role and users.role columns to VARCHAR(64), verify the change.
Usage: Open PowerShell as the user that can run mysql/mysql dump, then run:
  .\tools\migrate-role-to-varchar.ps1
You will be prompted for MySQL username, database name and (securely) for password.
#>

Param()

Write-Host "=== Migrate role columns to VARCHAR(64) ==="

# Prompt for DB info
$dbUser = Read-Host "MySQL username (default: root)"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = 'root' }
$dbName = Read-Host "Database name (default: restaurant)"
if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = 'restaurant' }

# Get password securely
Write-Host "Enter MySQL password for user $dbUser (won't echo)"
$securePwd = Read-Host -AsSecureString
$ptr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePwd)
$plainPwd = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
[System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)

# Create backup filename
$timestamp = Get-Date -Format yyyyMMddHHmmss
$backupPath = Join-Path -Path (Get-Location) -ChildPath "restaurant_backup_$timestamp.sql"
Write-Host "Backing up database '$dbName' to $backupPath"

$dumpCmd = "mysqldump -u $dbUser -p`"$plainPwd`" $dbName > `"$backupPath`""
# Use cmd invocation to allow redirection
cmd /c $dumpCmd
if ($LASTEXITCODE -ne 0) {
    Write-Host "Backup failed with exit code $LASTEXITCODE" -ForegroundColor Red
    exit 1
}
Write-Host "Backup complete." -ForegroundColor Green

# Safety: show current distinct role values
Write-Host "Current distinct role values in staff and users (before change):"
$checkRolesCmd = "mysql -u $dbUser -p`"$plainPwd`" -D $dbName -e \"SELECT 'staff roles'; SELECT DISTINCT role FROM staff; SELECT 'users roles'; SELECT DISTINCT role FROM users;\""
cmd /c $checkRolesCmd

# Ask for confirmation
$confirm = Read-Host "Proceed to modify columns to VARCHAR(64)? (yes/no)"
if ($confirm -ne 'yes') { Write-Host 'Cancelled by user.'; exit 0 }

# Run ALTER TABLE statements
$alterCmd = "mysql -u $dbUser -p`"$plainPwd`" -D $dbName -e \"ALTER TABLE staff MODIFY COLUMN role VARCHAR(64) NOT NULL; ALTER TABLE users MODIFY COLUMN role VARCHAR(64) NULL;\""
cmd /c $alterCmd
if ($LASTEXITCODE -ne 0) {
    Write-Host "ALTER TABLE failed with exit code $LASTEXITCODE" -ForegroundColor Red
    exit 1
}
Write-Host "ALTER TABLE succeeded." -ForegroundColor Green

# Verify column types
Write-Host "Verifying column types:"
$verifyCmd = "mysql -u $dbUser -p`"$plainPwd`" -D $dbName -e \"SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='$dbName' AND COLUMN_NAME='role' AND TABLE_NAME IN ('staff','users');\""
cmd /c $verifyCmd

Write-Host "Adding coordinator_staff_id column to events (if not present):"
$addColCmd = "mysql -u $dbUser -p`"$plainPwd`" -D $dbName -e \"ALTER TABLE events ADD COLUMN IF NOT EXISTS coordinator_staff_id VARCHAR(64) NULL;\""
cmd /c $addColCmd

Write-Host "Verifying events table columns now:"
$verifyEventsCmd = "mysql -u $dbUser -p`"$plainPwd`" -D $dbName -e \"SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='$dbName' AND TABLE_NAME='events' AND COLUMN_NAME='coordinator_staff_id';\""
cmd /c $verifyEventsCmd

Write-Host "Migration complete. You should restart the backend if it's running."
Write-Host "If anything goes wrong, you can restore the backup with: mysql -u $dbUser -p $dbName < $backupPath"

# Clear plain password from memory
$plainPwd = $null

Write-Host "Done."