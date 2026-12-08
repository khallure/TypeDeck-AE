<#
.SYNOPSIS
    Installs the TypeDeck CEP 12 HTML5 Extension into Adobe After Effects on Windows.
.PARAMETER Scope
    User   (default): Installs to %APPDATA%\Adobe\CEP\extensions\com.khallure.typedeck (no admin required).
    System: Installs to C:\Program Files (x86)\Common Files\Adobe\CEP\extensions\com.khallure.typedeck (requires admin).
.PARAMETER Link
    Creates an NTFS Directory Junction directly to the repository's extension folder (ideal for dev/git pull sync).
#>
param(
    [ValidateSet("User", "System")]
    [string]$Scope = "User",
    [switch]$Link
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$sourceExt = Join-Path $repoRoot "extension"
$manifestFile = Join-Path $sourceExt "CSXS\manifest.xml"

if (-not (Test-Path $manifestFile)) {
    Write-Error "CEP extension manifest not found at: $manifestFile"
    exit 1
}

# Enable PlayerDebugMode for CSXS.9 .. CSXS.13 in HKCU (user-scope, no Admin needed)
$csxsVersions = @("9", "10", "11", "12", "13")
foreach ($ver in $csxsVersions) {
    $regPath = "HKCU:\Software\Adobe\CSXS.$ver"
    try {
        if (-not (Test-Path $regPath)) {
            New-Item -Path $regPath -Force | Out-Null
        }
        Set-ItemProperty -Path $regPath -Name "PlayerDebugMode" -Value "1" -Type String -Force
    } catch {
        Write-Warning "Could not set PlayerDebugMode at $regPath : $($_.Exception.Message)"
    }
}
Write-Host "[OK] Enabled PlayerDebugMode = 1 for CSXS.9..13 (HKCU)" -ForegroundColor Cyan

if ($Scope -eq "System") {
    $cepRoot = Join-Path ${env:ProgramFiles(x86)} "Common Files\Adobe\CEP\extensions"
    if (-not $cepRoot) {
        $cepRoot = "C:\Program Files (x86)\Common Files\Adobe\CEP\extensions"
    }
} else {
    $cepRoot = Join-Path $env:APPDATA "Adobe\CEP\extensions"
}

if (-not (Test-Path $cepRoot)) {
    New-Item -ItemType Directory -Force -Path $cepRoot | Out-Null
}

$destExt = Join-Path $cepRoot "com.khallure.typedeck"

if (Test-Path $destExt) {
    $existing = Get-Item $destExt -Force
    if ($existing.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
        $existing.Delete()
    } else {
        Remove-Item $destExt -Recurse -Force
    }
}

if ($Link) {
    $linked = $false
    try {
        New-Item -ItemType Junction -Path $destExt -Target $sourceExt -Force | Out-Null
        Write-Host "[LINK-JUNCTION] Linked to: $destExt -> $sourceExt" -ForegroundColor Green
        $linked = $true
    } catch {
        Write-Warning "Directory Junction failed: $($_.Exception.Message). Falling back to Copy."
    }
    if (-not $linked) {
        Copy-Item -Path $sourceExt -Destination $destExt -Recurse -Force
        Write-Host "[OK] Copied to: $destExt" -ForegroundColor Green
    }
} else {
    Copy-Item -Path $sourceExt -Destination $destExt -Recurse -Force
    Write-Host "[OK] Installed to: $destExt" -ForegroundColor Green
}

Write-Host ""
Write-Host "Done! Restart After Effects and open: Window -> Extensions -> TypeDeck" -ForegroundColor Cyan
