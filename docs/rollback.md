# Rollback / بازگشت

Return to the Bootstrap theme without rebooting first:

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
/etc/init.d/uhttpd restart
```

If `uhttpd` restart fails with ubus errors, check that exactly one `ubusd` is running, the ubus socket exists, and `ubus list`, `rpcd`, `log` and `uhttpd` respond before rebooting. Do not start a second manual `/sbin/ubusd &` as root; a duplicate ubusd broke login in an early test.

To remove the theme files completely after switching to Bootstrap:

```sh
rm -rf /usr/share/ucode/luci/template/themes/neo /www/luci-static/neo
rm -f /etc/uci-defaults/30_luci-theme-neo
```

برگشت به تم Bootstrap با سه دستور اول انجام می‌شود؛ اول ریبوت نکنید.
