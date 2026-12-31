# Changelog

## v49 — theme only

- Removed the NEO VPN panel, its sidebar button, pages, backend, service and stored configs from the package. The theme appearance is unchanged from v48.
- Refresh updates in place without flicker on panel-free LuCI pages.
- Package: `releases/neo-theme-visual-v49.tar.gz` (see `releases/SHA256SUMS`).
- Offline checks passed (syntax, permissions, no panel code, menu harness). On-router confirmation is by the owner after install.

## Earlier milestones (summary)

- v37–v48: NEO VPN panel experiments (later removed in v49 at the owner's decision), sidebar widened to 200px, panel moved inside LuCI like other menus.
- v25–v36: editor-driven design iterations, uniform cards, editor-like menu/Software layout, Log out placement and brightness fixes, full-width package-config boxes, router image switched from WebP to PNG (uhttpd served WebP as a download).
- v17–v24: purple-glass template reproduction from the theme editor, dashboard-as-reference rebuild, refresh-flicker fix.
- v7–v16: page-by-page theme rebuild after an external build broke LuCI; permission and duplicate-ubusd lessons; dropdown positioning fixes; appearance-editor experiments.

Some intermediate versions were only checked offline and were judged on the router by the owner; this changelog does not claim every version was verified on hardware.
