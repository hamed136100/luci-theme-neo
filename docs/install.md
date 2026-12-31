# Install / نصب

Back up first / اول بکاپ بگیرید:

```sh
sysupgrade -b /root/gale-backup.tar.gz
```

Download the backup to your own computer with SFTP. Never share it: it contains router settings and password material.

Upload `neo-theme-visual-v49.tar.gz` to `/root` with MobaXterm or SCP, then:

```sh
mv /root/neo-theme-visual-v49.tar.gz /tmp/
rm -rf /tmp/neo-theme-v49
mkdir -p /tmp/neo-theme-v49
tar -xzf /tmp/neo-theme-visual-v49.tar.gz -C /tmp/neo-theme-v49
rm -rf /usr/share/ucode/luci/template/themes/neo /www/luci-static/neo
cp -a /tmp/neo-theme-v49/neo-theme-visual-v49/rootfs/usr/share/ucode/luci/template/themes/neo /usr/share/ucode/luci/template/themes/
cp -a /tmp/neo-theme-v49/neo-theme-visual-v49/rootfs/www/luci-static/neo /www/luci-static/
cp -a /tmp/neo-theme-v49/neo-theme-visual-v49/rootfs/etc/uci-defaults/30_luci-theme-neo /etc/uci-defaults/30_luci-theme-neo
chown -R root:root /usr/share/ucode/luci/template/themes/neo /www/luci-static/neo
chmod 755 /usr/share/ucode/luci/template/themes/neo /www/luci-static/neo /etc/uci-defaults/30_luci-theme-neo
chmod 644 /usr/share/ucode/luci/template/themes/neo/* /www/luci-static/neo/*
uci set luci.main.mediaurlbase='/luci-static/neo'
uci commit luci
/etc/init.d/rpcd restart
/etc/init.d/uhttpd restart
```

Then hard-refresh LuCI with Ctrl+F5. Permissions matter: directories 755, files 644, owner root:root. Wrong permissions broke LuCI login in an early version.

بعد از دستورها در مرورگر Ctrl+F5 بزنید. مجوزها مهم‌اند: پوشه‌ها 755، فایل‌ها 644، مالک root:root.
