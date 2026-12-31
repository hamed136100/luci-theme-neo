#!/bin/sh
# Rebuild a release tarball from src/rootfs
set -eu
VERSION="${1:-v49}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="neo-theme-visual-${VERSION}"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT
mkdir -p "$STAGE/$NAME"
cp -a "$ROOT/src/rootfs" "$STAGE/$NAME/"
cp "$ROOT/README.md" "$ROOT/CHANGELOG.md" "$STAGE/$NAME/" 2>/dev/null || true
find "$STAGE/$NAME" -type d -exec chmod 755 {} +
find "$STAGE/$NAME" -type f -exec chmod 644 {} +
chmod 755 "$STAGE/$NAME/rootfs/etc/uci-defaults/30_luci-theme-neo"
mkdir -p "$ROOT/releases"
tar -czf "$ROOT/releases/${NAME}.tar.gz" -C "$STAGE" "$NAME"
cd "$ROOT/releases" && sha256sum "${NAME}.tar.gz"
