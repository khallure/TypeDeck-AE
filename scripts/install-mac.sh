#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(dirname "$SCRIPT_DIR")"
SOURCE_EXT="$REPO_ROOT/extension"
BUNDLE_ID="com.khallure.typedeck"

LINK_MODE=0
SYSTEM_MODE=0
for arg in "$@"; do
    case "$arg" in
        --link) LINK_MODE=1 ;;
        --system) SYSTEM_MODE=1 ;;
    esac
done

if [[ ! -f "$SOURCE_EXT/CSXS/manifest.xml" ]]; then
    echo "Error: CEP extension manifest not found at $SOURCE_EXT/CSXS/manifest.xml" >&2
    exit 1
fi

# Enable PlayerDebugMode for CSXS.9..13
for ver in 9 10 11 12 13; do
    defaults write "com.adobe.CSXS.${ver}" PlayerDebugMode 1 >/dev/null 2>&1 || true
done
echo "[OK] Enabled PlayerDebugMode = 1 for com.adobe.CSXS.9..13"

if [[ "$SYSTEM_MODE" -eq 1 ]]; then
    CEP_ROOT="/Library/Application Support/Adobe/CEP/extensions"
else
    CEP_ROOT="$HOME/Library/Application Support/Adobe/CEP/extensions"
fi

mkdir -p "$CEP_ROOT"
DEST_EXT="$CEP_ROOT/$BUNDLE_ID"

if [[ -L "$DEST_EXT" ]]; then
    rm -f "$DEST_EXT"
elif [[ -d "$DEST_EXT" ]]; then
    rm -rf "$DEST_EXT"
fi

if [[ "$LINK_MODE" -eq 1 ]]; then
    ln -sfn "$SOURCE_EXT" "$DEST_EXT"
    echo "[LINK] Symlinked: $DEST_EXT -> $SOURCE_EXT"
else
    cp -R "$SOURCE_EXT" "$DEST_EXT"
    echo "[OK] Installed to: $DEST_EXT"
fi

echo ""
echo "Done! Restart After Effects and open: Window -> Extensions -> TypeDeck"
