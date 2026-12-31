# luci-theme-neo

A dark pink-purple glass theme for the original OpenWrt LuCI interface.

> فارسی: [README.fa.md](README.fa.md)

![Status preview](screenshots/status.png)

*Preview screenshot with sample data. Your router data will differ.*

## Screenshots

All screenshots are preview renders with sample data — no real router data is shown.

### Status / Overview

![Status overview](screenshots/status.png)

### Network Interfaces

![Network interfaces](screenshots/network.png)

### Wireless

![Wireless](screenshots/wireless.png)

### Software

![Software package manager](screenshots/software.png)

### System Settings

![System settings](screenshots/system.png)

## Features

- Based on the original LuCI structure: all menus, submenus, pages and forms are preserved.
- Single dark pink-purple glass appearance, 200px sidebar.
- Uniform cards, editor-like Software page, bright Log out at the sidebar bottom.
- NEO logo in bright white with an orange neon N.
- White 3D Google Wifi router image with blue lights on the first page (PNG).
- Seven-color gauge fills and an animated Software install gauge with no invented percentage.
- Persian RTL / English LTR theme text.
- Refresh updates in place without menu/card flicker.
- Theme only: no VPN panel, no VPN core, no configs, no network/firewall/DNS changes.

## Compatibility

Developed and iterated on a Google Wifi (Gale) running OpenWrt 25.12 with LuCI (ucode templates). Other OpenWrt 25.12 LuCI installs may work, but are not tested. Back up your router settings before installing any theme.

## Install

See [docs/install.md](docs/install.md). Short version: upload the release tarball to `/root` with MobaXterm/SCP, extract it in `/tmp`, copy `rootfs/` over `/`, fix permissions (directories 755, files 644, uci-defaults 755, owner root:root), set `luci.main.mediaurlbase='/luci-static/neo'`, restart rpcd/uhttpd, then hard-refresh the browser (Ctrl+F5).

## Rollback

See [docs/rollback.md](docs/rollback.md). Returning to Bootstrap:

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
/etc/init.d/uhttpd restart
```

## Status

Personal project, work in progress. Version v49 is theme-only. Offline checks passed; final judgement is always on the router itself. Use at your own risk.

## License and attribution

GPL-2.0-or-later, see [LICENSE](LICENSE). This theme is based on OpenWrt LuCI; OpenWrt and LuCI are trademarks/projects of their respective owners. This project is not affiliated with or endorsed by OpenWrt.
