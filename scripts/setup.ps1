$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $projectRoot
if (Test-Path -LiteralPath '.env') { Write-Output '.env zaten mevcut; değiştirilmedi.'; exit 0 }
function New-Secret { $bytes = New-Object byte[] 48; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); $rng.Dispose(); return [Convert]::ToBase64String($bytes) }
$frontendPort = 5175
$backendPort = 5085
$listeners = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty LocalPort)
while ($frontendPort -in $listeners) { $frontendPort++ }
while ($backendPort -in $listeners -or $backendPort -eq $frontendPort) { $backendPort++ }
@"
POSTGRES_PASSWORD=$(New-Secret)
JWT_KEY=$(New-Secret)
SEED_PASSWORD=NovaDesk.Demo!2026
FRONTEND_PORT=$frontendPort
BACKEND_PORT=$backendPort
"@ | Set-Content -LiteralPath '.env' -Encoding ascii
Write-Output "NovaDesk .env oluşturuldu. Frontend: $frontendPort, Backend: $backendPort. PostgreSQL host'a açılmaz."
