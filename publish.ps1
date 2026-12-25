# Builds the whole website into one folder, ready to copy to the server.
# Usage: .\publish.ps1            (admin at /keshvam-desk)
#        .\publish.ps1 -AdminPath my-secret-desk
param([string]$AdminPath = 'keshvam-desk', [string]$Out = "$PSScriptRoot\publish")
$ErrorActionPreference = 'Stop'
function Assert-Ok { if ($LASTEXITCODE) { throw "The last step failed (exit code $LASTEXITCODE)." } }
$env:ADMIN_PATH = $AdminPath
dotnet publish "$PSScriptRoot\backend\src\Keshvam.Api" -c Release -o $Out; Assert-Ok
foreach ($app in @(@('frontend', 'site-app'), @('admin', 'admin-app'))) {
    Push-Location "$PSScriptRoot\$($app[0])"
    try {
        if (-not (Test-Path node_modules)) { npm ci; Assert-Ok }
        npx tsc --noEmit; Assert-Ok
        npx vite build --outDir "$Out\$($app[1])" --emptyOutDir; Assert-Ok
    } finally { Pop-Location }
}
if ($AdminPath -ne 'keshvam-desk') { Write-Host "Set Admin__Path=$AdminPath on the server too, so both match." -ForegroundColor Yellow }
Write-Host "Ready in $Out"
