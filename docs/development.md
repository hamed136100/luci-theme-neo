# Development

- Source of truth: `src/rootfs/` mirrors the router filesystem layout.
  - `src/rootfs/usr/share/ucode/luci/template/themes/neo/` — LuCI ucode templates (header/footer/sysauth). ucode is not JavaScript: no `s[i]` string indexing, no JS array `.filter().join()` idioms.
  - `src/rootfs/www/luci-static/neo/` — `neo.css`, `neo.js`, `router.png` (PNG only; uhttpd served WebP as a download).
  - `src/rootfs/etc/uci-defaults/30_luci-theme-neo` — registers the theme.
- Keep it lightweight for Gale-class hardware: plain CSS, small vanilla JS, inline SVG. No frameworks or chart libraries.
- Preserve original LuCI menus, submenus, pages and forms. Change appearance, not structure.
- Cache-bust asset URLs with a version query (`?v=NN`) on each release.
- Build a release tarball with `scripts/package.sh`.
- Judge iterations installed on the router, not from preview images alone. Keep Bootstrap rollback ready and SSH open while testing.
- Never commit router backups, passwords, tokens, configs, or raw network/firewall output.
