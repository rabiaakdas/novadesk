$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if (-not (Test-Path '.env')) { throw 'Run scripts/setup.ps1 first.' }
$values = @{}
Get-Content '.env' | ForEach-Object { if ($_ -match '^([^#=]+)=(.*)$') { $values[$matches[1]] = $matches[2] } }
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:ASPNETCORE_URLS = 'http://localhost:5085'
$env:ConnectionStrings__Default = "Host=localhost;Port=5435;Database=novadesk;Username=novadesk;Password=$($values['POSTGRES_PASSWORD'])"
$env:Jwt__Key = $values['JWT_KEY']
$env:Seed__Password = $values['SEED_PASSWORD']
$env:Database__Initialize = 'true'
dotnet run --project src/backend/NovaDesk.Api
exit $LASTEXITCODE
