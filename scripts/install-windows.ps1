<#
.SYNOPSIS
    Installs TypeDeck.jsx into Adobe After Effects ScriptUI Panels on Windows.
.PARAMETER Scope
    User  (default): Installs to %APPDATA%\Adobe\After Effects\<ver>\Scripts\ScriptUI Panels (no admin required, AE 2020+).
    System: Installs to C:\Program Files\Adobe\Adobe After Effects <ver>\Support Files\Scripts\ScriptUI Panels (may require admin).
.PARAMETER Link
    Creates a live HardLink/SymbolicLink directly to the repo's TypeDeck.jsx (ideal for development/git pull auto-sync).
#>
param(
    [ValidateSet("User", "System")]
    [string]$Scope = "User",
    [switch]$Link
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
$sourceJsx = Join-Path $repoRoot "TypeDeck.jsx"

if (-not (Test-Path $sourceJsx)) {
    Write-Error "TypeDeck.jsx not found at: $sourceJsx"
    exit 1
}

$targets = @()

if ($Scope -eq "User") {
    $userAdobeBase = Join-Path $env:APPDATA "Adobe\After Effects"
    if (Test-Path $userAdobeBase) {
        $verDirs = Get-ChildItem -Path $userAdobeBase -Directory
        foreach ($v in $verDirs) {
            $panelDir = Join-Path $v.FullName "Scripts\ScriptUI Panels"
            $targets += $panelDir
        }
    }
}

if ($Scope -eq "System" -or $targets.Count -eq 0) {
    $progBases = @("C:\Program Files\Adobe", "D:\Program Files\Adobe")
    foreach ($pb in $progBases) {
        if (Test-Path $pb) {
            $aeDirs = Get-ChildItem -Path $pb -Directory -Filter "Adobe After Effects *"
            foreach ($ae in $aeDirs) {
                $sf = Join-Path $ae.FullName "Support Files\Scripts\ScriptUI Panels"
                if (Test-Path (Join-Path $ae.FullName "Support Files")) {
                    $targets += $sf
                }
            }
        }
    }
}

if ($targets.Count -eq 0) {
    Write-Warning "No Adobe After Effects installation folders detected automatically."
    Write-Host "Manual install: Copy TypeDeck.jsx into your After Effects 'Scripts\ScriptUI Panels' folder." -ForegroundColor Yellow
    exit 1
}

$installed = 0
foreach ($destDir in $targets) {
    try {
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        }
        $destFile = Join-Path $destDir "TypeDeck.jsx"
        if ($Link) {
            if (Test-Path $destFile) {
                Remove-Item $destFile -Force
            }
            $srcRoot = [System.IO.Path]::GetPathRoot($sourceJsx)
            $dstRoot = [System.IO.Path]::GetPathRoot($destFile)
            $linked = $false
            if ($srcRoot -ieq $dstRoot) {
                try {
                    New-Item -ItemType HardLink -Path $destFile -Target $sourceJsx -Force | Out-Null
                    Write-Host "[LINK-HARD] Linked to: $destFile" -ForegroundColor Green
                    $linked = $true
                } catch {}
            }
            if (-not $linked) {
                try {
                    New-Item -ItemType SymbolicLink -Path $destFile -Target $sourceJsx -Force | Out-Null
                    Write-Host "[LINK-SYM] Linked to: $destFile" -ForegroundColor Green
                    $linked = $true
                } catch {
                    Write-Warning "Symlink failed (no Dev Mode/Admin); falling back to Copy."
                }
            }
            if (-not $linked) {
                Copy-Item -Path $sourceJsx -Destination $destFile -Force
                Write-Host "[OK] Copied to: $destFile" -ForegroundColor Green
            }
        } else {
            Copy-Item -Path $sourceJsx -Destination $destFile -Force
            Write-Host "[OK] Installed to: $destFile" -ForegroundColor Green
        }
        $installed++
    } catch {
        Write-Warning "Failed to copy to $destDir : $($_.Exception.Message)"
        Write-Host "Tip: Run as Administrator if installing to Program Files." -ForegroundColor Yellow
    }
}

if ($installed -gt 0) {
    Write-Host ""
    Write-Host "Done! Restart Adobe After Effects, then open:" -ForegroundColor Cyan
    Write-Host "  Window -> TypeDeck.jsx" -ForegroundColor White
    exit 0
} else {
    exit 1
}
