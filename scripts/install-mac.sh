#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"
SOURCE_JSX="$REPO_ROOT/TypeDeck.jsx"

if [[ ! -f "$SOURCE_JSX" ]]; then
    echo "Error: TypeDeck.jsx not found at $SOURCE_JSX" >&2
    exit 1
fi

INSTALLED=0

# 1. User preferences Scripts/ScriptUI Panels (no sudo needed)
USER_AE_BASE="$HOME/Library/Preferences/Adobe/After Effects"
if [[ -d "$USER_AE_BASE" ]]; then
    for ver_dir in "$USER_AE_BASE"/*; do
        [[ -d "$ver_dir" ]] || continue
        target_dir="$ver_dir/Scripts/ScriptUI Panels"
        mkdir -p "$target_dir"
        cp -f "$SOURCE_JSX" "$target_dir/TypeDeck.jsx"
        echo "[OK] Installed to: $target_dir/TypeDeck.jsx"
        INSTALLED=$((INSTALLED + 1))
    done
fi

# 2. Fallback / System Applications folder
for ae_app in /Applications/Adobe\ After\ Effects*; do
    [[ -d "$ae_app" ]] || continue
    target_dir="$ae_app/Scripts/ScriptUI Panels"
    if [[ -d "$ae_app/Scripts" ]]; then
        mkdir -p "$target_dir" 2>/dev/null || true
        if cp -f "$SOURCE_JSX" "$target_dir/TypeDeck.jsx" 2>/dev/null; then
            echo "[OK] Installed to: $target_dir/TypeDeck.jsx"
            INSTALLED=$((INSTALLED + 1))
        fi
    fi
done

if [[ "$INSTALLED" -eq 0 ]]; then
    echo "No After Effects directories writable or found." >&2
    echo "Copy $SOURCE_JSX manually to /Applications/Adobe After Effects <version>/Scripts/ScriptUI Panels/"
    exit 1
fi

echo ""
echo "Done! Restart After Effects and open: Window -> TypeDeck.jsx"
