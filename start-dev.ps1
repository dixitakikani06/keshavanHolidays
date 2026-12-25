# Starts the API, the website and the admin, each in its own window.
$root = $PSScriptRoot
foreach ($app in 'frontend', 'admin') {
    if (-not (Test-Path "$root\$app\node_modules")) { Push-Location "$root\$app"; npm ci; Pop-Location }
}
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\backend'; dotnet run --project src\Keshvam.Api"
Write-Host 'Starting the API. The first start takes longest because it builds the database.'
$ready = $false
foreach ($try in 1..60) {
    try { Invoke-WebRequest 'http://localhost:5080/api/public/site' -UseBasicParsing -TimeoutSec 3 | Out-Null; $ready = $true; break } catch { Start-Sleep -Seconds 1 }
}
if (-not $ready) { Write-Host 'The API is not answering yet. Look at its window for the reason.' -ForegroundColor Yellow }
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\frontend'; npm run dev"
Start-Process powershell -ArgumentList '-NoExit', '-Command', "Set-Location '$root\admin'; npm run dev"
Write-Host ''
Write-Host 'Website:      http://localhost:5273'
Write-Host 'Admin login:  http://localhost:5274/keshvam-desk/'
$first = "$root\backend\src\Keshvam.Api\App_Data\first-login.txt"
Write-Host "First login:  see $first (created on the first start)"
