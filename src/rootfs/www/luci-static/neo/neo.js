/* NEO LuCI theme (Visual v49, theme only) — progressive enhancement (vanilla JS, no libraries).
 * Theme-owned features only; all original LuCI menus, forms and actions stay
 * functional. The only requests are read-only LuCI RPC counter reads on
 * Network > Interfaces; nothing here changes a router setting.
 *
 * Contents:
 *  1. Dark / Light theme toggle (saved in localStorage; OS preference first)
 *  2. Persian (RTL) / English (LTR) toggle for theme-owned labels
 *  3. Font size: Compact / Normal / Large
 *  4. Section detection (accent color per LuCI section)
 *  5. Network > Interfaces glass dashboard (gauges + line charts)
 *  5b. Status > Overview glass dashboard (read-only LuCI data)
 *  6. System > Software: glass package list + install/update progress panel
 *  6b. System > System: glass settings cards around the real LuCI form
 *  6c. Services: glass service cards above the real LuCI service form
 *  6d. Status > Logs: emerald glass viewer above LuCI's raw log
 *  7. Keyboard / outside-click handling for dropdown menus
 */
(function () {
  'use strict';
  try {
    if (document.querySelector('.neo-login')) return;   /* login page stays plain */
    var root = document.documentElement;
    var body = document.body;
    if (!body) return;

    var K_THEME = 'neo-theme', K_LANG = 'neo-lang', K_FONT = 'neo-font';
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function storeGet(key, def) {
      try { var v = localStorage.getItem(key); return v == null ? def : v; } catch (e) { return def; }
    }
    function storeSet(key, val) {
      try { localStorage.setItem(key, val); } catch (e) {}
    }
    function $(sel, el) { return (el || document).querySelector(sel); }
    function $$(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
      });
    }

    /* Visual v25: natural 3D Google Wifi image (from Hamed's photo,
     * watermark/store logo removed, transparent WebP in the theme).
     * Asset path derives from this script's own URL so it resolves
     * on the router (/luci-static/neo/) and in offline previews. */
    function neoRouterImg() {
      var base = '/luci-static/neo/';
      try {
        var sc = document.querySelector('script[src*="neo.js"]');
        if (sc) base = sc.getAttribute('src').replace(/neo\.js(\?.*)?$/, '');
      } catch (e) {}
      return base + 'router.png?v=29';
    }

    /* ---------------- translations (theme-owned text only) ---------------- */
    var DICT = {
      en: {
        logout: 'Log out', theme: 'Theme', language: 'Language', fontSize: 'Font size',
        dark: 'Dark', light: 'Light',
        sampleData: 'Sample data', liveData: 'Live data', sampleNote: 'Traffic values are sample data until real interface counters are available.', liveNote: 'Throughput is calculated from real LuCI interface counters.',
        connected: 'Connected', disconnected: 'Disconnected', disabled: 'Disabled',
        protocol: 'Protocol', ipv4: 'IPv4', uptime: 'Uptime', rx: 'RX', tx: 'TX',
        traffic60: 'Traffic — Last 60s', download: 'Download', upload: 'Upload', live: 'Live',
        now: 'Now', ago60: '−60s', throughput: 'Current throughput', link: 'link speed',
        dashTitle: 'Interfaces overview',
        network: 'Network', interfaces: 'Interfaces', ifaceSub: 'Manage network interfaces, protocols and traffic.',
        search: 'Search...', refresh: 'Refresh', layout: 'Show or hide the interface table',
        up: 'Up', gateway: 'Gateway', dhcpServer: 'DHCP Server', ssid: 'SSID', wireless: 'Wireless',
        more: 'Toggle details', rxDown: 'RX / Download', txUp: 'TX / Upload',
        addIface: 'Add new interface...', configured: 'configured', upCount: 'up',
        showing: 'Showing', of: 'of', interfacesWord: 'interfaces',
        ifaceStatus: 'Interface', statusCol: 'Status', protocolCol: 'Protocol', ipv4Col: 'IPv4',
        uptimeCol: 'Uptime', rxCol: 'RX', txCol: 'TX', actionsCol: 'Actions',
        edit: 'Edit', restart: 'Restart',
        inActive: 'In progress', waiting: 'Waiting', done: 'Done', failed: 'Failed',
        pageOffline: 'Interface status is read from this LuCI page; throughput values are sample data.',
        pkgTitle: 'Package operation', liveBadge: 'LIVE', elapsed: 'Elapsed',
        liveLog: 'Live log', noOutput: 'Waiting for package manager output…',
        cancelBlocked: 'Cancel is disabled: package operations cannot be cancelled safely once started.',
        close: 'Close', viewDetails: 'View details', hideDetails: 'Hide details',
        stagePrepare: 'Preparing', stageDownload: 'Downloading', stageInstall: 'Installing',
        stageConfigure: 'Configuring', stageFinished: 'Finished',
        errorHint: 'The package operation reported an error. Nothing was claimed as successful.',
        successHint: 'Package operation finished. The package list will refresh.',
        indeterminate: 'Working', package: 'Package',
        system: 'System', software: 'Software', softwareSub: 'Manage packages — install, update and remove software',
        installedTab: 'Installed', updatesTab: 'Updates', updateAvailable: 'Update available', upToDate: 'Up to date',
        notInstalled: 'Available', installedStatus: 'Installed', searchPackages: 'Filter packages…',
        packageSize: 'Package size', dependencies: 'Dependencies', notReported: 'Not reported',
        updatingPackage: 'Updating package', installingPackage: 'Installing package', removingPackage: 'Removing package',
        updatingLists: 'Updating package lists', cancel: 'Cancel', viewLog: 'View log', hideLog: 'Hide log',
        copyLog: 'Copy log', copied: 'Copied', updatesAvailable: 'updates available', showingPackages: 'Showing',
        samplePreview: 'Sample data preview — no package operation will run',
        status: 'Status', overview: 'Overview', statusSub: 'System overview for your router',
        systemInformation: 'System Information', device: 'Device', model: 'Model', firmware: 'Firmware',
        kernel: 'Kernel', architecture: 'Architecture', target: 'Target', hostname: 'Hostname',
        cpuLoad: 'CPU & Load', loadAverage: 'Load average', ramUsage: 'RAM Usage', storageUsage: 'Storage Usage',
        uptimeLoad: 'Uptime & Load', available: 'Available', used: 'Used', cached: 'Cached', overlay: 'Overlay',
        networkStatus: 'Network Status', wirelessStatus: 'Wireless Status', memory: 'Memory',
        realtimeTraffic: 'Realtime Traffic', throughput5: 'Throughput · Last 60 seconds', dhcpLeases: 'DHCP Leases',
        activeClients: 'Active clients', viewAll: 'View all', manageWireless: 'Manage Wireless',
        lastUpdated: 'Last updated', rebootPage: 'Reboot page', noData: 'No data reported by LuCI',
        radiosActive: 'radios active', clients: 'Clients', channel: 'Channel', leaseTime: 'Lease time',
        ipAddress: 'IP address', originalLuci: 'Original LuCI sections are preserved below.',
        systemSettings: 'System Settings', systemSub: 'General, time, logging and language settings for this device.',
        generalSettings: 'General Settings', loggingSettings: 'Logging', timeSync: 'Time Synchronization',
        languageStyle: 'Language and Style', hostLocalization: 'HOST & LOCALIZATION', systemLog: 'SYSTEM LOG',
        ntpBadge: 'NTP', appearanceBadge: 'APPEARANCE', neoAppearance: 'NEO appearance',
        appearanceNote: 'Theme-owned display preferences. They apply immediately and are not saved by Save & Apply.',
        sampleSystemPreview: 'Sample data preview — no setting will be saved or applied',
        unsavedHint: 'Changes require Save & Apply to take effect.',
        services: 'Services', servicesSub: 'Manage installed services from their real LuCI pages.',
        sampleServicesPreview: 'Sample data preview — no service or VPN will be started, stopped or applied',
        openService: 'Open service', configure: 'Configure', notConfigured: 'Not configured',
        sampleState: 'Sample state', servicePage: 'LuCI service page', originalServiceForm: 'Original LuCI service settings are preserved below.',
        logs: 'Logs', systemLogs: 'System Logs', kernelLog: 'Kernel Log',
        logsSub: 'Kernel, system, network and service events from LuCI.',
        sampleLogsPreview: 'Sample data preview — these are not router logs',
        allLogs: 'All', networkLogs: 'Network', vpnLogs: 'VPN', errorLogs: 'Errors',
        searchLogs: 'Search logs…', allLevels: 'All Levels', level: 'Level', wrap: 'Wrap',
        pauseView: 'Pause view', resumeView: 'Resume view', downloadLog: 'Download log',
        clearView: 'Clear view', showingLogs: 'Showing', logLines: 'lines', logSource: 'Source',
        logTimes: 'Times as reported by LuCI', waitingLog: 'Waiting for LuCI log data…',
        noLogMatches: 'No log lines match this view.', originalLog: 'Original LuCI controls & raw log',
        pausedView: 'View paused', liveView: 'Live view', sampleView: 'Sample view'
      },
      fa: {
        logout: 'خروج', theme: 'پوسته', language: 'زبان', fontSize: 'اندازه قلم',
        dark: 'تیره', light: 'روشن',
        sampleData: 'داده نمونه', liveData: 'داده زنده', sampleNote: 'مقادیر ترافیک نمونه‌اند تا زمانی که شمارنده واقعی اینترفیس در دسترس باشد.', liveNote: 'سرعت از شمارنده‌های واقعی اینترفیس LuCI محاسبه می‌شود.',
        connected: 'متصل', disconnected: 'قطع', disabled: 'غیرفعال',
        protocol: 'پروتکل', ipv4: 'IPv4', uptime: 'مدت اتصال', rx: 'RX', tx: 'TX',
        traffic60: 'ترافیک — ۶۰ ثانیه اخیر', download: 'دانلود', upload: 'آپلود', live: 'زنده',
        now: 'اکنون', ago60: '−۶۰ث', throughput: 'سرعت فعلی', link: 'سرعت لینک',
        dashTitle: 'نمای کلی اینترفیس‌ها',
        network: 'شبکه', interfaces: 'رابط‌ها', ifaceSub: 'مدیریت رابط‌ها، پروتکل‌ها و ترافیک شبکه.',
        search: 'جستجو...', refresh: 'تازه‌سازی', layout: 'نمایش یا پنهان کردن جدول رابط‌ها',
        up: 'فعال', gateway: 'دروازه', dhcpServer: 'سرور DHCP', ssid: 'نام شبکه', wireless: 'بی‌سیم',
        more: 'نمایش جزئیات', rxDown: 'RX / دریافت', txUp: 'TX / ارسال',
        addIface: '+ افزودن رابط جدید...', configured: 'پیکربندی‌شده', upCount: 'فعال',
        showing: 'نمایش', of: 'از', interfacesWord: 'رابط',
        ifaceStatus: 'رابط', statusCol: 'وضعیت', protocolCol: 'پروتکل', ipv4Col: 'IPv4',
        uptimeCol: 'مدت اتصال', rxCol: 'RX', txCol: 'TX', actionsCol: 'کنش‌ها',
        edit: 'ویرایش', restart: 'راه‌اندازی مجدد',
        inActive: 'در حال انجام', waiting: 'در انتظار', done: 'انجام شد', failed: 'خطا',
        pageOffline: 'وضعیت اینترفیس‌ها از همین صفحه LuCI خوانده می‌شود؛ مقادیر سرعت نمونه‌اند.',
        pkgTitle: 'عملیات بسته', liveBadge: 'زنده', elapsed: 'زمان گذشته',
        liveLog: 'گزارش زنده', noOutput: 'در انتظار خروجی مدیر بسته…',
        cancelBlocked: 'لغو غیرفعال است: عملیات بسته پس از شروع به‌طور امن قابل لغو نیست.',
        close: 'بستن', viewDetails: 'مشاهده جزئیات', hideDetails: 'پنهان کردن جزئیات',
        stagePrepare: 'آماده‌سازی', stageDownload: 'دانلود', stageInstall: 'نصب',
        stageConfigure: 'پیکربندی', stageFinished: 'پایان',
        errorHint: 'عملیات بسته خطا داد. هیچ موفقیتی ادعا نمی‌شود.',
        successHint: 'عملیات بسته تمام شد. فهرست بسته‌ها به‌روز می‌شود.',
        indeterminate: 'در حال اجرا', package: 'بسته',
        system: 'سیستم', software: 'نرم‌افزار', softwareSub: 'مدیریت بسته‌ها — نصب، به‌روزرسانی و حذف نرم‌افزار',
        installedTab: 'نصب‌شده', updatesTab: 'به‌روزرسانی‌ها', updateAvailable: 'به‌روزرسانی موجود', upToDate: 'به‌روز',
        notInstalled: 'در دسترس', installedStatus: 'نصب‌شده', searchPackages: 'جست‌وجوی بسته‌ها…',
        packageSize: 'حجم بسته', dependencies: 'وابستگی‌ها', notReported: 'گزارش نشده',
        updatingPackage: 'به‌روزرسانی بسته', installingPackage: 'نصب بسته', removingPackage: 'حذف بسته',
        updatingLists: 'به‌روزرسانی فهرست بسته‌ها', cancel: 'لغو', viewLog: 'مشاهده لاگ', hideLog: 'پنهان کردن لاگ',
        copyLog: 'کپی لاگ', copied: 'کپی شد', updatesAvailable: 'به‌روزرسانی موجود است', showingPackages: 'نمایش',
        samplePreview: 'پیش‌نمایش داده نمونه — هیچ عملیات بسته‌ای اجرا نمی‌شود',
        status: 'وضعیت', overview: 'نمای کلی', statusSub: 'نمای کلی سیستم روتر',
        systemInformation: 'اطلاعات سیستم', device: 'دستگاه', model: 'مدل', firmware: 'فریمور',
        kernel: 'کرنل', architecture: 'معماری', target: 'هدف', hostname: 'نام میزبان',
        cpuLoad: 'پردازنده و بار', loadAverage: 'میانگین بار', ramUsage: 'مصرف RAM', storageUsage: 'مصرف ذخیره‌سازی',
        uptimeLoad: 'مدت روشن‌بودن و بار', available: 'در دسترس', used: 'استفاده‌شده', cached: 'کش', overlay: 'Overlay',
        networkStatus: 'وضعیت شبکه', wirelessStatus: 'وضعیت بی‌سیم', memory: 'حافظه',
        realtimeTraffic: 'ترافیک لحظه‌ای', throughput5: 'سرعت · ۶۰ ثانیه اخیر', dhcpLeases: 'اجاره‌های DHCP',
        activeClients: 'کلاینت‌های فعال', viewAll: 'مشاهده همه', manageWireless: 'مدیریت بی‌سیم',
        lastUpdated: 'آخرین به‌روزرسانی', rebootPage: 'صفحه راه‌اندازی مجدد', noData: 'LuCI داده‌ای گزارش نکرده است',
        radiosActive: 'رادیوی فعال', clients: 'کلاینت', channel: 'کانال', leaseTime: 'زمان اجاره',
        ipAddress: 'نشانی IP', originalLuci: 'بخش‌های اصلی LuCI در ادامه حفظ شده‌اند.',
        systemSettings: 'تنظیمات سیستم', systemSub: 'تنظیمات عمومی، زمان، لاگ و زبان این دستگاه.',
        generalSettings: 'تنظیمات عمومی', loggingSettings: 'لاگ‌گیری', timeSync: 'همگام‌سازی زمان',
        languageStyle: 'زبان و ظاهر', hostLocalization: 'میزبان و منطقه', systemLog: 'لاگ سیستم',
        ntpBadge: 'NTP', appearanceBadge: 'ظاهر', neoAppearance: 'ظاهر NEO',
        appearanceNote: 'ترجیح‌های نمایشی تم؛ فوراً اعمال می‌شوند و با Save & Apply ذخیره نمی‌شوند.',
        sampleSystemPreview: 'پیش‌نمایش داده نمونه — هیچ تنظیمی ذخیره یا اعمال نمی‌شود',
        unsavedHint: 'برای اعمال تغییرات Save & Apply لازم است.',
        services: 'سرویس‌ها', servicesSub: 'مدیریت سرویس‌های نصب‌شده از صفحه واقعی LuCI.',
        sampleServicesPreview: 'پیش‌نمایش داده نمونه — هیچ سرویس یا VPN شروع، متوقف یا اعمال نمی‌شود',
        openService: 'بازکردن سرویس', configure: 'پیکربندی', notConfigured: 'پیکربندی نشده',
        sampleState: 'وضعیت نمونه', servicePage: 'صفحه سرویس LuCI', originalServiceForm: 'تنظیمات اصلی سرویس LuCI در ادامه حفظ شده‌اند.',
        logs: 'لاگ‌ها', systemLogs: 'لاگ سیستم', kernelLog: 'لاگ کرنل',
        logsSub: 'رویدادهای کرنل، سیستم، شبکه و سرویس‌ها از LuCI.',
        sampleLogsPreview: 'پیش‌نمایش داده نمونه — این‌ها لاگ روتر نیستند',
        allLogs: 'همه', networkLogs: 'شبکه', vpnLogs: 'VPN', errorLogs: 'خطاها',
        searchLogs: 'جست‌وجوی لاگ…', allLevels: 'همه سطح‌ها', level: 'سطح', wrap: 'شکستن خط',
        pauseView: 'توقف نما', resumeView: 'ادامه نما', downloadLog: 'دانلود لاگ',
        clearView: 'پاک‌کردن نما', showingLogs: 'نمایش', logLines: 'خط', logSource: 'منبع',
        logTimes: 'زمان‌ها همان‌گونه که LuCI گزارش می‌کند', waitingLog: 'در انتظار داده لاگ LuCI…',
        noLogMatches: 'هیچ خطی با این نما مطابق نیست.', originalLog: 'کنترل‌های اصلی LuCI و لاگ خام',
        pausedView: 'نما متوقف است', liveView: 'نمای زنده', sampleView: 'نمای نمونه'
      }
    };

    var theme = 'dark'; /* Visual v28: night palette only; no day/night button, no day mode */
    var lang = storeGet(K_LANG, 'en') === 'fa' ? 'fa' : 'en';
    var font = storeGet(K_FONT, 'normal');
    function t(key) { return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key; }

    /* ---------------- 1-3. theme, language, font ---------------- */
    function applyTheme() {
      root.setAttribute('data-neo-theme', theme);
    }

    function applyI18n() {
      $$('[data-neo-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-neo-i18n')); });
      $$('[data-neo-i18n-title]').forEach(function (el) {
        var v = t(el.getAttribute('data-neo-i18n-title'));
        el.setAttribute('title', v);
        if (!el.id || el.id !== 'neo-lang') el.setAttribute('aria-label', v);
      });
    }

    function applyLang() {
      root.setAttribute('lang', lang);
      root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
      var dock = $('.neo-dock');
      if (dock) dock.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
      var lb = $('#neo-lang');
      if (lb) {
        lb.textContent = lang === 'fa' ? 'EN' : 'فا';
        lb.setAttribute('aria-label', t('language'));
        lb.setAttribute('title', t('language'));
      }
      applyI18n();
      [buildInterfaces,function(){buildStatus(true);},function(){buildSoftware(true);},function(){buildSystem(true);},function(){buildServices(true);},function(){buildLogs(true);},refreshPkgPanel].forEach(safeBuild);
    }

    function applyFont() {
      root.setAttribute('data-neo-font', font);
      var sel = $('#neo-font');
      if (sel && sel.value !== font) sel.value = font;
      var rebuild = function () { [buildInterfaces,buildStatus,function(){buildSoftware(true);},function(){buildSystem(true);},function(){buildServices(true);},function(){buildLogs(true);}].forEach(safeBuild); };
      if (typeof ResizeObserver !== 'undefined' && $('#neo-iface-dashboard')) setTimeout(rebuild, 60);
      else rebuild();
    }

    /* ---------------- clock (Asia/Tehran, theme formatting only) ---------------- */
    function tickClock() {
      var el = $('#neo-clock');
      if (!el) return;
      try {
        el.textContent = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-GB', {
          timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date());
      } catch (e) {
        el.textContent = new Date().toISOString().slice(11, 16);
      }
    }

    /* ---------------- 4. section accent ---------------- */
    var SECTIONS = [
      ['logs', /\/admin[\/-]status[\/-](logs|syslog|dmesg|kernel-log)|\/admin[\/-](logs|syslog|dmesg)/i],
      ['services', /\/admin[\/-]services/i],
      ['network', /\/admin[\/-]network/i],
      ['system', /\/admin[\/-]system/i],
      ['status', /\/admin[\/-]status|\/admin\/?$/i]
    ];
    var sectionKey = 'status';
    function safeBuild(fn){ try{ if(typeof fn==='function') fn(); }catch(e){ if(window.console) console.warn('[NeoTheme]',e); } }
    /* Visual v23 — in-place refresh: morph new markup into existing nodes so
     * auto-refresh updates only numbers/gauges/data. Header, menus and cards
     * are never redrawn, entrance animation never replays, focus is kept. */
    function morphNode(oldNode, newNode) {
      if (oldNode.nodeType !== newNode.nodeType || oldNode.nodeName !== newNode.nodeName) {
        oldNode.replaceWith(newNode.cloneNode(true)); return;
      }
      if (oldNode.nodeType === 3) {
        if (oldNode.nodeValue !== newNode.nodeValue) oldNode.nodeValue = newNode.nodeValue;
        return;
      }
      if (oldNode.nodeType !== 1) return;
      var i, attr;
      for (i = oldNode.attributes.length - 1; i >= 0; i--) {
        attr = oldNode.attributes[i].name;
        if (!newNode.hasAttribute(attr)) oldNode.removeAttribute(attr);
      }
      for (i = 0; i < newNode.attributes.length; i++) {
        attr = newNode.attributes[i];
        if (oldNode.getAttribute(attr.name) !== attr.value) oldNode.setAttribute(attr.name, attr.value);
      }
      morphChildren(oldNode, newNode);
    }
    function morphChildren(oldParent, newParent) {
      var oldKids = Array.prototype.slice.call(oldParent.childNodes);
      var newKids = Array.prototype.slice.call(newParent.childNodes);
      var n = Math.max(oldKids.length, newKids.length);
      for (var i = 0; i < n; i++) {
        if (i >= newKids.length) { oldKids[i].remove(); }
        else if (i >= oldKids.length) { oldParent.appendChild(newKids[i].cloneNode(true)); }
        else morphNode(oldKids[i], newKids[i]);
      }
    }
    function morphHtml(el, html) {
      if (!el) return;
      if (!el.childNodes.length) { el.innerHTML = html; return; }
      var tmp = document.createElement('div');
      tmp.innerHTML = html;
      morphChildren(el, tmp);
    }
    /* Entrance animation runs once per page load only. */
    var neoEntered = false;
    function markEntered() {
      if (neoEntered) return;
      neoEntered = true;
      body.classList.add('neo-enter');
      setTimeout(function () { body.classList.remove('neo-enter'); body.classList.add('neo-entered'); }, 2600); /* v25 card pop stagger 190ms */
    }


    /* LuCI stores body[data-page] with dashes ("admin-system-package-manager").
     * Match against both the dashed and the slashed form so every page path,
     * including ones with real hyphens like package-manager, is recognized. */
    function locationRaw() {
      var dash = '/' + (body.getAttribute('data-page') || '') + ' ' + (location.pathname || '');
      return dash + ' ' + dash.replace(/-/g, '/');
    }

    function isSystemPage() {
      return /\/admin[\/-]system[\/-]system(?:$|[\/?#\s])/i.test(locationRaw()) ||
        body.getAttribute('data-neo-preview') === 'system-sample';
    }

    function isSoftwarePage() {
      return /\/admin[\/-]system[\/-](package-manager|package|opkg|software|packages)(?:$|[\/?#\s])/i.test(locationRaw()) ||
        body.getAttribute('data-neo-preview') === 'software-sample';
    }

    function isServicesPage() {
      return /\/admin[\/-]services(?:$|[\/-?#\s])/i.test(locationRaw()) ||
        body.getAttribute('data-neo-preview') === 'services-sample';
    }

    function isLogsPage() {
      return /\/admin[\/-]status[\/-](logs|syslog|dmesg|kernel-log)(?:$|[\/-?#\s])/i.test(locationRaw()) ||
        body.getAttribute('data-neo-preview') === 'logs-sample';
    }

    function detectSection() {
      var raw = locationRaw();
      var key = null, i;
      for (i = 0; i < SECTIONS.length; i++) {
        if (SECTIONS[i][1].test(raw)) { key = SECTIONS[i][0]; break; }
      }
      if (!key) {
        var active = document.querySelector('#topmenu > li.active > a, #topmenu a.active, #topmenu a[aria-current="page"]');
        if (active) {
          var a = ((active.getAttribute('href') || '') + ' ' + (active.textContent || '')).toLowerCase();
          if (a.indexOf('log') !== -1) key = 'logs';
          else if (a.indexOf('service') !== -1) key = 'services';
          else if (a.indexOf('network') !== -1) key = 'network';
          else if (a.indexOf('software') !== -1 || a.indexOf('package') !== -1) key = 'system';
          else if (a.indexOf('system') !== -1) key = 'system';
          else if (a.indexOf('status') !== -1) key = 'status';
        }
      }
      sectionKey = key || 'status';
      body.setAttribute('data-neo-section', sectionKey);
      body.classList.toggle('neo-software-page', isSoftwarePage());
      body.classList.toggle('neo-system-page', isSystemPage());
      body.classList.toggle('neo-services-page', isServicesPage());
      body.classList.toggle('neo-logs-page', isLogsPage());
    }

    /* ---------------- 5. Network > Interfaces dashboard ---------------- */
    var SAMPLE_IFACES = [
      { key: 'wan', name: 'WAN', dev: 'eth1 • WAN', state: 'connected',
        protocol: 'DHCP client', ipv4: '192.0.2.24/24', uptime: '02:14:08', extraKey: 'gateway', extra: '192.0.2.1',
        rx: 286.4, tx: 41.2, max: 1000, link: 'Sample link', ymax: 400, ylabels: ['400M', '200M', '0'],
        down: [120, 165, 230, 310, 275, 205, 155, 190, 250, 225, 170, 205, 265, 286],
        up: [18, 24, 33, 45, 39, 30, 22, 27, 36, 31, 24, 29, 38, 41] },
      { key: 'lan', name: 'LAN', dev: 'br-lan • Bridge', state: 'connected',
        protocol: 'Static address', ipv4: '192.168.1.1/24', uptime: '02:14:08', extraKey: 'dhcpServer', extra: 'Enabled',
        rx: 73.8, tx: 58.6, max: 1000, link: 'Sample link', ymax: 125, ylabels: ['125M', '62M', '0'],
        down: [28, 39, 58, 82, 70, 52, 38, 47, 66, 58, 43, 54, 69, 74],
        up: [20, 29, 43, 61, 53, 40, 30, 37, 50, 45, 34, 42, 55, 59] },
      { key: 'wifi', name: 'Wireless', dev: 'wlan0 • 5 GHz', state: 'connected',
        protocol: 'Wireless (AP)', ipv4: '192.168.1.1/24', uptime: '02:13:51', extraKey: 'ssid', extra: 'Sample-5G',
        rx: 154.9, tx: 63.4, max: 1000, link: 'Sample link', ymax: 250, ylabels: ['250M', '125M', '0'],
        down: [62, 88, 126, 176, 151, 112, 84, 104, 142, 126, 94, 116, 145, 155],
        up: [22, 31, 45, 66, 57, 43, 32, 39, 54, 48, 36, 44, 58, 63] }
    ];

    /* Real throughput state. Counters are read through LuCI's authenticated
     * read-only RPC layer; if that is unavailable (offline preview or ACL),
     * the dashboard stays clearly marked as Sample data. */
    var liveIfaces = {};
    var liveHistory = {};
    var livePrev = {};
    var livePolling = false;

    function niceYmax(v) {
      var steps = [10, 25, 50, 100, 125, 250, 400, 500, 750, 1000, 2500, 5000, 10000];
      for (var i = 0; i < steps.length; i++) if (v <= steps[i]) return steps[i];
      return Math.ceil(v / 1000) * 1000;
    }
    function yLabels(max) {
      function f(v) { return v >= 1000 ? ((v / 1000) + 'G') : (Math.round(v) + 'M'); }
      return [f(max), f(max / 2), '0'];
    }
    function formatUptime(sec) {
      sec = Math.max(0, Math.floor(Number(sec) || 0));
      var d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
      function pad(n) { return (n < 10 ? '0' : '') + n; }
      return (d ? d + 'd ' : '') + pad(h) + ':' + pad(m) + ':' + pad(s);
    }

    function extractInterfaces() {
      var out = [];
      try {
        var host = $('#cbi-network-interface');
        if (!host) return out;
        var rows = $$('tbody tr', host).filter(function (tr) { return tr.querySelector('td'); });
        if (!rows.length) rows = $$('tr', host).filter(function (tr) { return tr.querySelector('td'); });
        rows.forEach(function (tr) {
          var tds = $$('td', tr);
          if (tds.length < 2) return;
          var txt = tds.map(function (td) { return (td.textContent || '').replace(/\s+/g, ' ').trim(); });
          var first = tds[0];
          var nameEl = first.querySelector('.iface-name, strong, b') || first;
          var name = (nameEl.textContent || '').replace(/\s+/g, ' ').trim();
          if (!name) return;
          if (/^(interface|network|device|status|protocol|ipv4|uptime|rx|tx)$/i.test(name)) return;
          var joined = txt.join(' | ');
          var ip = (joined.match(/\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d+)?\b/) || [''])[0];
          var proto = /dhcp/i.test(joined) ? 'DHCP client' : (/static/i.test(joined) ? 'Static address' : (/ppp/i.test(joined) ? 'PPPoE' : (/wireless|wi-?fi|\(ap\)/i.test(joined) ? 'Wireless (AP)' : '')));
          var disconnected = /no link|\bdown\b|disconnected|connected:?\s*no\b|\bdisabled\b/i.test(joined);
          var state = disconnected ? (/disabled/i.test(joined) ? 'disabled' : 'disconnected') : 'connected';
          var uptime = '';
          txt.forEach(function (s) {
            if (/^(\d+d\s+)?\d+(:\d{2}){2}$/.test(s) || /^\d+\s*(d|h|m)(\s+\d+\s*(h|m))?$/i.test(s)) uptime = s;
          });
          out.push({ name: name.slice(0, 32), state: state, protocol: proto || '—', ipv4: ip || '—', uptime: uptime || '—' });
        });
      } catch (e) {}
      return out;
    }

    function ifaceIcon(key) {
      if (key === 'lan') return '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="4" width="7" height="6" rx="1.5"/><rect x="8.5" y="14" width="7" height="6" rx="1.5"/><path d="M6.5 10v2.5h11V10M12 12.5V14"/></svg>';
      if (key === 'wifi') return '<svg viewBox="0 0 24 24"><path d="M3.5 9.2a13 13 0 0 1 17 0"/><path d="M6.6 12.6a8.5 8.5 0 0 1 10.8 0"/><path d="M9.5 16a4.2 4.2 0 0 1 5 0"/><circle cx="12" cy="19" r="1.1"/></svg>';
      return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 2.6 4.5 5.6 4.5 9s-1.5 6.4-4.5 9c-3-2.6-4.5-5.6-4.5-9S9 5.6 12 3z"/></svg>';
    }

    function factRow(label, value, cls) {
      return '<div><dt>' + esc(label) + '</dt><dd' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(value) + '</dd></div>';
    }

    function polar(cx, cy, r, frac) {
      var a = (150 + 240 * Math.max(0, Math.min(1, frac))) * Math.PI / 180;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    }

    function gaugeSvg(i, iface) {
      var frac = Math.max(0.015, Math.min(1, iface.rx / (iface.max || 1)));
      var cx = 100, cy = 100, r = 64;
      var a0 = 150 * Math.PI / 180, a1 = 30 * Math.PI / 180;
      var sx = cx + Math.cos(a0) * r, sy = cy + Math.sin(a0) * r;
      var ex = cx + Math.cos(a1) * r, ey = cy + Math.sin(a1) * r;
      var track = 'M ' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ' A ' + r + ' ' + r + ' 0 1 1 ' + ex.toFixed(2) + ' ' + ey.toFixed(2);
      var len = 240 / 180 * Math.PI * r;
      var marks = ['0', '250', '500', '750', '1G'];
      var ticks = '', labels = '';
      for (var k = 0; k <= 24; k++) {
        var f = k / 24, major = k % 6 === 0;
        var p1 = polar(cx, cy, r + (major ? 11 : 8), f), p2 = polar(cx, cy, r + 5, f);
        ticks += '<line class="neo-tick' + (major ? ' major' : '') + '" x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '"/>';
        if (major) {
          var lp = polar(cx, cy, r - 14, f);
          labels += '<text class="neo-tick-label" x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 3).toFixed(1) + '" text-anchor="middle">' + esc(marks[k / 6]) + '</text>';
        }
      }
      var np = polar(cx, cy, r - 18, frac), nb = polar(cx, cy, r - 40, frac), tip = polar(cx, cy, r - 3, frac);
      return '<svg class="neo-gauge" viewBox="0 0 200 152" role="img" aria-label="' + esc(iface.name + ' ' + iface.rx.toFixed(1) + ' Mbps ' + t('sampleData')) + '">' +
        '<defs><linearGradient id="neo-gauge-grad-' + i + '" x1="0" y1="1" x2="1" y2="0">' +
        '<stop offset="0.000" stop-color="#ef4444"/><stop offset="0.167" stop-color="#f97316"/><stop offset="0.333" stop-color="#facc15"/><stop offset="0.500" stop-color="#22c55e"/><stop offset="0.667" stop-color="#06b6d4"/><stop offset="0.833" stop-color="#3b82f6"/><stop offset="1.000" stop-color="#a855f7"/></linearGradient></defs>' +
        '<circle class="neo-gauge-dial" cx="' + cx + '" cy="' + cy + '" r="' + (r - 29) + '"/>' +
        ticks + labels +
        '<path class="neo-gauge-track" d="' + track + '"/>' +
        '<path class="neo-gauge-arc" d="' + track + '" stroke="url(#neo-gauge-grad-' + i + ')" style="stroke:url(#neo-gauge-grad-' + i + ') !important" stroke-dasharray="' + (len * frac).toFixed(1) + ' ' + len.toFixed(1) + '"/>' +
        '<line class="neo-needle-glow" x1="' + nb[0].toFixed(1) + '" y1="' + nb[1].toFixed(1) + '" x2="' + np[0].toFixed(1) + '" y2="' + np[1].toFixed(1) + '"/>' +
        '<line class="neo-needle" x1="' + nb[0].toFixed(1) + '" y1="' + nb[1].toFixed(1) + '" x2="' + np[0].toFixed(1) + '" y2="' + np[1].toFixed(1) + '"/>' +
        '<circle class="neo-needle-tip" cx="' + tip[0].toFixed(1) + '" cy="' + tip[1].toFixed(1) + '" r="3.4"/>' +
        '<circle class="neo-needle-hub" cx="' + cx + '" cy="' + cy + '" r="5"/>' +
        '<text class="neo-gauge-val" x="' + cx + '" y="100" text-anchor="middle">' + esc(iface.rx.toFixed(1)) + '</text>' +
        '<text class="neo-gauge-unit" x="' + cx + '" y="116" text-anchor="middle">Mbps</text>' +
        '<text class="neo-gauge-dl" x="' + cx + '" y="133" text-anchor="middle">↓ ' + esc(t('download')) + '</text>' +
        '<text class="neo-gauge-cap" x="' + cx + '" y="146" text-anchor="middle">' + esc(iface.link || '') + '</text>' +
        '</svg>';
    }

    function chartSvg(i, iface) {
      var W = 420, H = 120, L = 36, R = 8, T = 8, B = 20;
      var ymax = iface.ymax || 1000;
      function pts(arr) {
        return arr.map(function (v, k) {
          return [L + (W - L - R) * k / (arr.length - 1), H - B - (H - T - B) * Math.min(1, v / ymax)];
        });
      }
      function curve(p) {
        var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
        for (var k = 0; k < p.length - 1; k++) {
          var p0 = p[k - 1] || p[k], p1 = p[k], p2 = p[k + 1], p3 = p[k + 2] || p2;
          d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
            (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
            p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
        }
        return d;
      }
      var pd = pts(iface.down), pu = pts(iface.up);
      var area = curve(pd) + ' L ' + pd[pd.length - 1][0].toFixed(1) + ' ' + (H - B) + ' L ' + pd[0][0].toFixed(1) + ' ' + (H - B) + ' Z';
      var yl = iface.ylabels || ['1G', '500M', '0'];
      var grid = '', ylab = '';
      for (var g = 0; g < 3; g++) {
        var y = T + (H - T - B) * g / 2;
        grid += '<line class="neo-grid" x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '"/>';
        ylab += '<text class="neo-axis" x="' + (L - 7) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end">' + esc(yl[g]) + '</text>';
      }
      var xl = [t('ago60'), '−45s', '−30s', '−15s', t('now')];
      var xlab = '';
      for (var xi = 0; xi < 5; xi++) {
        var xx = L + (W - L - R) * xi / 4;
        var anchor = xi === 0 ? 'start' : (xi === 4 ? 'end' : 'middle');
        xlab += '<text class="neo-axis" x="' + xx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="' + anchor + '">' + esc(xl[xi]) + '</text>';
      }
      var dots = '';
      [3, 8].forEach(function (di) {
        if (pd[di]) dots += '<circle class="neo-dot" cx="' + pd[di][0].toFixed(1) + '" cy="' + pd[di][1].toFixed(1) + '" r="3.2"/>';
      });
      return '<svg class="neo-linechart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('traffic60')) + ' ' + esc(t('sampleData')) + '">' +
        '<defs><linearGradient id="neo-area-' + i + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" class="neo-stop-area-a"/><stop offset="1" class="neo-stop-area-b"/></linearGradient></defs>' +
        grid + ylab + xlab +
        '<path class="neo-chart-area" fill="url(#neo-area-' + i + ')" d="' + area + '"/>' +
        '<path class="neo-chart-up" d="' + curve(pu) + '"/>' +
        '<path class="neo-chart-down" d="' + curve(pd) + '"/>' +
        dots +
        '</svg>';
    }

    function filterIfaces(q, dash) {
      q = (q || '').trim().toLowerCase();
      $$('.neo-iface-card', dash).forEach(function (card) {
        var name = (card.getAttribute('data-iface-name') || '').toLowerCase();
        card.style.display = (!q || name.indexOf(q) !== -1) ? '' : 'none';
      });
      var table = $('#ifaces');
      if (table) $$('tbody tr', table).forEach(function (tr) {
        var name = ((tr.getAttribute('data-iface') || '') + ' ' + (tr.textContent || '')).toLowerCase();
        tr.style.display = (!q || name.indexOf(q) !== -1) ? '' : 'none';
      });
    }

    var ifaceQuery = '';

    function buildInterfaces() {
      var dash = $('#neo-iface-dashboard');
      var isIface = /\/admin\/network\/(interfaces|network)(?:$|[\/?#\s])/i.test(locationRaw());
      var head = $('#neo-iface-pagehead');
      if (!isIface) {
        if (dash) dash.remove();
        if (head) head.remove();
        body.classList.remove('neo-iface-hide-table');
        return;
      }
      var host = $('#maincontent') || body;
      var mount = $('#cbi-network-interface') || host.querySelector('.cbi-map') || null;
      var tabmenu = $('#tabmenu');
      var real = extractInterfaces();
      var cards = [];
      for (var i = 0; i < 3; i++) {
        var base = SAMPLE_IFACES[i];
        var r = real[i] || null;
        var rn = r && r.name ? r.name : '';
        var wifi = /^(wlan|wifi|wireless|ath|ra|mt)/i.test(rn) || (!r && base.key === 'wifi');
        cards.push({
          key: wifi ? 'wifi' : base.key,
          name: wifi ? t('wireless') : (rn ? (/^[a-z][a-z0-9_-]*$/i.test(rn) ? rn.toUpperCase() : rn) : base.name),
          state: r ? r.state : base.state,
          protocol: (r && r.protocol && r.protocol !== '—') ? r.protocol : base.protocol,
          ipv4: (r && r.ipv4 && r.ipv4 !== '—') ? r.ipv4 : base.ipv4,
          uptime: (r && r.uptime && r.uptime !== '—') ? r.uptime : base.uptime,
          dev: base.dev, extraKey: base.extraKey, extra: base.extra,
          rx: base.rx, tx: base.tx, max: base.max, link: base.link,
          ymax: base.ymax, ylabels: base.ylabels, down: base.down, up: base.up,
          live: false
        });
        var live = liveIfaces[cards[cards.length - 1].key];
        if (live) {
          var card = cards[cards.length - 1];
          card.name = live.name || card.name;
          card.dev = live.dev || card.dev;
          card.state = live.state || card.state;
          card.protocol = live.protocol || card.protocol;
          card.ipv4 = live.ipv4 || card.ipv4;
          card.uptime = live.uptime || card.uptime;
          card.extraKey = live.extraKey || card.extraKey;
          card.extra = live.extra || card.extra;
          card.rx = live.rx; card.tx = live.tx;
          card.link = live.link || card.link;
          card.down = live.down; card.up = live.up;
          card.ymax = live.ymax; card.ylabels = live.ylabels;
          card.live = true;
        }
      }
      if (!head) {
        head = document.createElement('section');
        head.id = 'neo-iface-pagehead';
        head.className = 'neo-iface-pagehead';
        host.insertBefore(head, host.firstChild);
      }
      var q = ifaceQuery;
      head.innerHTML =
        '<div class="neo-iface-headline">' +
          '<div class="neo-crumbs"><span>' + esc(t('network')) + '</span><i aria-hidden="true">›</i><strong>' + esc(t('interfaces')) + '</strong></div>' +
          '<p class="neo-iface-sub">' + esc(t('ifaceSub')) + '</p>' +
        '</div>' +
        '<div class="neo-head-tools">' +
          '<span class="neo-sample-badge' + (cards.every(function (c) { return c.live; }) ? ' neo-live-badge' : '') + '" title="' + esc(t(cards.every(function (c) { return c.live; }) ? 'liveNote' : 'sampleNote')) + '">' + esc(t(cards.every(function (c) { return c.live; }) ? 'liveData' : 'sampleData')) + '</span>' +
          '<label class="neo-iface-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
            '<input type="search" id="neo-iface-search" placeholder="' + esc(t('search')) + '" aria-label="' + esc(t('search')) + '" value="' + esc(q) + '"></label>' +
          '<button type="button" class="neo-icon-btn" id="neo-iface-refresh" title="' + esc(t('refresh')) + '" aria-label="' + esc(t('refresh')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg></button>' +
          '<button type="button" class="neo-icon-btn" id="neo-iface-layout" title="' + esc(t('layout')) + '" aria-label="' + esc(t('layout')) + '" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg></button>' +
        '</div>';
      if (!dash) {
        dash = document.createElement('section');
        dash.id = 'neo-iface-dashboard';
        dash.className = 'neo-iface-dashboard';
        dash.setAttribute('data-neo-sample', cards.every(function (c) { return c.live; }) ? 'false' : 'true');
        if (mount && mount.parentNode) mount.parentNode.insertBefore(dash, mount);
        else if (tabmenu && tabmenu.parentNode) tabmenu.parentNode.insertBefore(dash, tabmenu.nextSibling);
        else host.appendChild(dash);
      }
      var html = '<div class="neo-iface-grid">';
      cards.forEach(function (c, idx) {
        var stateLabel = t(c.state === 'connected' ? 'connected' : (c.state === 'disabled' ? 'disabled' : 'disconnected'));
        var statusVal = c.state === 'connected' ? t('up') : stateLabel;
        html += '<article class="neo-iface-card neo-iface-' + (idx + 1) + (c.key === 'wifi' ? ' neo-iface-wifi' : '') + '" data-neo-sample="' + (c.live ? 'false' : 'true') + '" data-iface-name="' + esc(c.name) + '">' +
          '<header class="neo-iface-top">' +
            '<span class="neo-iface-icon" aria-hidden="true">' + ifaceIcon(c.key) + '</span>' +
            '<div class="neo-iface-name"><h3>' + esc(c.name) + '</h3>' +
              '<span class="neo-badge neo-badge-' + esc(c.state) + '"><i aria-hidden="true"></i>' + esc(stateLabel) + '</span></div>' +
            '<div class="neo-iface-end"><button type="button" class="neo-iface-more" aria-label="' + esc(t('more')) + '" title="' + esc(t('more')) + '">⋯</button>' +
              '<span class="neo-iface-dev">' + esc(c.dev) + '</span></div>' +
          '</header>' +
          '<div class="neo-iface-body">' +
            '<div class="neo-gauge-wrap">' + gaugeSvg(idx, c) + '</div>' +
            '<div class="neo-iface-info">' +
              '<dl class="neo-iface-facts">' +
                factRow(t('statusCol'), statusVal, 'neo-fact-status') +
                factRow(t('protocol'), c.protocol) +
                factRow(t('ipv4'), c.ipv4, 'neo-ltr') +
                factRow(t('uptime'), c.uptime, 'neo-ltr') +
                factRow(t(c.extraKey), c.extra) +
              '</dl>' +
              '<div class="neo-rxtx">' +
                '<div class="neo-txbox neo-txbox-rx"><span class="neo-tx-ic" aria-hidden="true">↓</span><span class="neo-tx-txt"><small>' + esc(t('rxDown')) + '</small><b class="neo-ltr">' + c.rx.toFixed(1) + ' Mbps</b></span></div>' +
                '<div class="neo-txbox neo-txbox-tx"><span class="neo-tx-ic" aria-hidden="true">↑</span><span class="neo-tx-txt"><small>' + esc(t('txUp')) + '</small><b class="neo-ltr">' + c.tx.toFixed(1) + ' Mbps</b></span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="neo-chart-card">' +
            '<div class="neo-chart-head"><span class="neo-chart-title">' + esc(t('traffic60')) + '</span>' +
              '<span class="neo-legend"><i class="neo-lg-down"></i>' + esc(t('download')) + '<i class="neo-lg-up"></i>' + esc(t('upload')) + '<i class="neo-lg-live"></i>' + esc(t('live')) + '</span></div>' +
            chartSvg(idx, c) +
          '</div>' +
        '</article>';
      });
      html += '</div>';
      morphHtml(dash, html);
      var search = $('#neo-iface-search');
      if (search) search.addEventListener('input', function () {
        ifaceQuery = search.value || '';
        filterIfaces(ifaceQuery, dash);
      });
      var rf = $('#neo-iface-refresh');
      if (rf) rf.addEventListener('click', function () { location.reload(); });
      var lay = $('#neo-iface-layout');
      if (lay) lay.addEventListener('click', function () {
        var on = body.classList.toggle('neo-iface-hide-table');
        lay.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      $$('.neo-iface-more', dash).forEach(function (b) {
        b.addEventListener('click', function () {
          var card = b.closest('.neo-iface-card');
          if (card) card.classList.toggle('neo-iface-facts-off');
        });
      });
      if (q) filterIfaces(q, dash);
      dash.setAttribute('data-ready', 'true');
      startLivePolling();
    }

    function startLivePolling() {
      if (livePolling || !window.L || typeof L.require !== 'function') return;
      livePolling = true;
      L.require('rpc').then(function (rpc) {
        var callDump = rpc.declare({ object: 'network.interface', method: 'dump', expect: { '': {} } });
        var callDevices = rpc.declare({ object: 'network.device', method: 'status', expect: { '': {} } });
        function poll() {
          Promise.all([callDump(), callDevices()]).then(function (res) {
            var dump = res[0] || {}, devices = res[1] || {};
            var ifaces = Array.isArray(dump.interface) ? dump.interface : [];
            function byName(names) {
              for (var i = 0; i < ifaces.length; i++) if (names.indexOf(ifaces[i].interface) !== -1) return ifaces[i];
              return null;
            }
            var wan = byName(['wan', 'wan6']);
            var lan = byName(['lan']);
            var third = null;
            ifaces.forEach(function (it) {
              if (!third && it !== wan && it !== lan && it.interface !== 'loopback') third = it;
            });
            var selected = [ ['wan', wan], ['lan', lan], ['wifi', third] ];
            var now = Date.now(), changed = false;
            selected.forEach(function (pair) {
              var key = pair[0], it = pair[1];
              if (!it) return;
              var devName = it.l3_device || it.device || '';
              var dev = devices[devName] || {};
              var stats = dev.statistics || {};
              var rxBytes = Number(stats.rx_bytes), txBytes = Number(stats.tx_bytes);
              if (!isFinite(rxBytes) || !isFinite(txBytes)) return;
              var prev = livePrev[key], rx = 0, tx = 0;
              if (prev && now > prev.time) {
                var dt = (now - prev.time) / 1000;
                rx = Math.max(0, (rxBytes - prev.rx) * 8 / dt / 1000000);
                tx = Math.max(0, (txBytes - prev.tx) * 8 / dt / 1000000);
              }
              livePrev[key] = { time: now, rx: rxBytes, tx: txBytes };
              var hist = liveHistory[key] || (liveHistory[key] = { down: [], up: [] });
              if (prev) { hist.down.push(rx); hist.up.push(tx); }
              while (hist.down.length > 31) { hist.down.shift(); hist.up.shift(); }
              var down = hist.down.length ? hist.down.slice() : [0, 0];
              var up = hist.up.length ? hist.up.slice() : [0, 0];
              if (down.length === 1) { down.unshift(down[0]); up.unshift(up[0]); }
              var ymax = niceYmax(Math.max.apply(null, down.concat(up).concat([10])) * 1.15);
              var addr = it['ipv4-address'] && it['ipv4-address'][0];
              var route = (it.route || []).filter(function (r) { return r.target === '0.0.0.0' && r.nexthop; })[0];
              liveIfaces[key] = {
                name: key === 'wifi' && !/^(wlan|wifi|wireless)/i.test(it.interface || '') ? String(it.interface || 'Interface').toUpperCase() : (key === 'wifi' ? t('wireless') : String(it.interface || key).toUpperCase()),
                dev: devName || it.interface || '',
                state: it.up ? 'connected' : 'disconnected',
                protocol: it.proto ? String(it.proto).replace(/_/g, ' ') : '—',
                ipv4: addr ? addr.address + '/' + addr.mask : '—',
                uptime: formatUptime(it.uptime),
                extraKey: route ? 'gateway' : 'statusCol',
                extra: route ? route.nexthop : (it.up ? t('up') : t('disconnected')),
                rx: rx, tx: tx, link: dev.speed ? (dev.speed + ' Mbps link') : 'Live counters',
                down: down, up: up, ymax: ymax, ylabels: yLabels(ymax)
              };
              changed = true;
            });
            if (changed && /\/admin\/network\/(interfaces|network)(?:$|[\/?#\s])/i.test(locationRaw())) buildInterfaces();
          }).catch(function () { /* keep Sample data badge */ });
        }
        poll();
        setInterval(poll, 2000);
      }).catch(function () { livePolling = false; });
    }

    /* ---------------- 6. System > Software ----------------
     * Progressive enhancement of LuCI's real package-manager DOM. The
     * original controls, tabs, table, pager and action buttons stay in
     * place and keep their handlers; this code only annotates them and
     * adds a status cell / summary. No package operation is started here.
     * The offline preview is explicitly marked Sample data and its action
     * buttons only open a sample modal. */
    var lastPkg = null;
    var pkgState = null;
    var pkgTimer = 0;
    var softwareBuilding = false;
    var softwareObserver = null;
    var softwareTimer = 0;
    var sampleModalOpened = false;

    function softwarePreview() {
      return body.getAttribute('data-neo-preview') === 'software-sample';
    }
    function cleanCell(el) {
      return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : '';
    }
    function softwareMode() {
      var tab = $('.cbi-tabmenu.mode li.cbi-tab[data-mode], .cbi-tabmenu li.cbi-tab[data-mode], ul.tabs li.active[data-mode], [data-mode].active');
      return tab ? tab.getAttribute('data-mode') : 'available';
    }
    function pagerTotal() {
      var pager = $('.controls > .pager .text');
      var m = cleanCell(pager).match(/(\d+)\s*$/);
      return m ? parseInt(m[1], 10) : null;
    }
    function pkgIconSvg() {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="M4.5 7.8 12 12l7.5-4.2M12 12v8.5"/></svg>';
    }
    function rowState(btn, mode) {
      var action = btn ? (btn.getAttribute('data-action') || btn.getAttribute('data-command') || '') : '';
      var txt = cleanCell(btn);
      if (action === 'upgrade' || /^upgrade/i.test(txt)) return { key: 'update', label: t('updateAvailable') };
      if (action === 'install' || /^install(?!ed)/i.test(txt)) return { key: 'available', label: t('notInstalled') };
      if (action === 'remove' || /^remove/i.test(txt)) return { key: 'installed', label: t('installedStatus') };
      if (/^installed$/i.test(txt)) return mode === 'installed'
        ? { key: 'installed', label: t('installedStatus') }
        : { key: 'uptodate', label: t('upToDate') };
      return { key: 'neutral', label: txt || '—' };
    }
    function markRows() {
      var table = $('#packages');
      if (!table) return;
      var mode = softwareMode();
      $$('tr', table).forEach(function (tr) {
        if (tr.classList.contains('cbi-section-table-titles')) return;
        var btn = tr.querySelector('.cbi-section-actions .btn, td:last-child .btn');
        if (!btn) return;
        var st = rowState(btn, mode);
        tr.classList.toggle('neo-row-installed', st.key === 'installed' || st.key === 'uptodate');
        tr.classList.toggle('neo-row-update', st.key === 'update');
        tr.classList.toggle('neo-row-available', st.key === 'available');
        tr.setAttribute('data-neo-pkg-state', st.key);
      });
    }

    function buildSoftware(force) {
      if (!isSoftwarePage() || softwareBuilding) return;
      var host = $('#maincontent');
      var table = $('#packages');
      if (!host) return;
      softwareBuilding = true;
      if (softwareObserver) softwareObserver.disconnect();
      try {
        body.classList.add('neo-software-page');
        host.classList.add('neo-software-host');

        /* Breadcrumb / title block above LuCI's own heading. */
        var hero = $('#neo-software-hero');
        if (!hero) {
          hero = document.createElement('div');
          hero.id = 'neo-software-hero';
          var h2 = $('h2', host);
          if (h2 && h2.parentNode) h2.parentNode.insertBefore(hero, h2);
          else host.insertBefore(hero, host.firstChild);
        }
        var diskEl=$('.cbi-progressbar',host); var diskTxt=diskEl?(diskEl.getAttribute('title')||cleanCell(diskEl)):'';
        var heroHtml =
          '<div class="neo-software-crumbs"><strong>' + esc(t('software')) + '</strong></div>' +
          (diskTxt ? '<span class="neo-free-space">Free space: <b>' + esc(diskTxt) + '</b></span>' : '') +
          (softwarePreview() ? '<span class="neo-sample-badge" title="' + esc(t('samplePreview')) + '">' + esc(t('sampleData')) + '</span>' : '');
        if (hero.__html !== heroHtml) { hero.__html = heroHtml; morphHtml(hero, heroHtml); }
        var descr = $('.cbi-map-descr', host);
        if (descr && !descr.querySelector('.neo-software-sub')) {
          var sub = document.createElement('span');
          sub.className = 'neo-software-sub';
          sub.textContent = t('softwareSub');
          descr.insertBefore(sub, descr.firstChild);
        } else if (descr) {
          descr.querySelector('.neo-software-sub').textContent = t('softwareSub');
        }

        /* Annotate LuCI's real controls so CSS can lay them out as the
         * reference toolbar without removing disk/manual/configure/i18n. */
        var controls = $('.cbi-section .controls', host);
        if (controls) {
          controls.classList.add('neo-software-controls');
          $$(':scope > div', controls).forEach(function (div) {
            if (div.querySelector('.cbi-progressbar')) div.classList.add('neo-ctl-disk');
            else if (div.querySelector('input[name="filter"]')) div.classList.add('neo-ctl-filter');
            else if (div.querySelector('input[name="install"]')) div.classList.add('neo-ctl-manual');
            else if (div.querySelector('input[name="filter_i18n"]')) div.classList.add('neo-ctl-i18n');
            else if (div.querySelector('[data-command="update"]')) div.classList.add('neo-ctl-actions');
          });
          var filter = $('input[name="filter"]', controls);
          if (filter) {
            filter.setAttribute('placeholder', t('searchPackages'));
            filter.setAttribute('aria-label', t('searchPackages'));
            if (softwarePreview() && !filter.__neoBound) {
              filter.__neoBound = true;
              filter.addEventListener('input', function () { buildSoftware(true); });
            }
          }
        }

        /* Available / Installed / Updates tabs. Counts are only shown when
         * LuCI's pager (or the labelled preview) actually reports them. */
        var mode = softwareMode();
        var total = pagerTotal();
        var tabmenu = $('.cbi-tabmenu.mode, .cbi-tabmenu, ul.tabs', host);
        if (tabmenu) {
          var ctlSec = controls ? controls.closest('.cbi-section') : null;
          if (ctlSec && ctlSec.parentNode && tabmenu.parentNode === ctlSec.parentNode && ctlSec.previousElementSibling !== tabmenu) ctlSec.parentNode.insertBefore(tabmenu, ctlSec);
          tabmenu.classList.add('neo-software-tabs');
          $$('li[data-mode]', tabmenu).forEach(function (li) {
            var m = li.getAttribute('data-mode');
            var a = $('a', li);
            if (!a) return;
            if (m === mode && total != null) li.setAttribute('data-neo-count', String(total));
            if (softwarePreview()) {
              var c = body.getAttribute('data-neo-count-' + m);
              if (c != null) li.setAttribute('data-neo-count', c);
            }
            var label = m === 'available' ? t('available') : (m === 'installed' ? t('installedTab') : t('updatesTab'));
            var count = li.getAttribute('data-neo-count');
            var html = '<span class="neo-tab-icon" aria-hidden="true">' + pkgIconSvg() + '</span><span>' + esc(label) + '</span>' +
              (count != null && count !== '' ? '<span class="neo-tab-count">' + esc(count) + '</span>' : '');
            if (a.__neoHtml !== html) { a.__neoHtml = html; morphHtml(a, html); }
            li.classList.toggle('neo-tab-active', m === mode);
            if (softwarePreview() && !li.__neoBound) {
              li.__neoBound = true;
              li.addEventListener('click', function (ev) {
                ev.preventDefault();
                $$('li[data-mode]', tabmenu).forEach(function (x) {
                  x.classList.remove('cbi-tab'); x.classList.add('cbi-tab-disabled');
                });
                li.classList.remove('cbi-tab-disabled'); li.classList.add('cbi-tab');
                buildSoftware(true);
              });
            }
          });
        }

        /* Visual v35: the three Actions buttons live in the same row as
         * the Available/Installed/Updates tabs (Hamed's green border),
         * aligned with the left-hand tab buttons and inside the page.
         * Moving the real LuCI node keeps its handlers intact. */
        if (tabmenu && controls) {
          var actionsEl = $('.neo-ctl-actions', controls) || $('.neo-ctl-actions', host);
          var tabrow = $('.neo-software-tabrow', host);
          if (!tabrow) {
            tabrow = document.createElement('div');
            tabrow.className = 'neo-software-tabrow';
            tabmenu.parentNode.insertBefore(tabrow, tabmenu);
          }
          if (tabmenu.parentNode !== tabrow) tabrow.appendChild(tabmenu);
          if (actionsEl && actionsEl.parentNode !== tabrow) tabrow.appendChild(actionsEl);
        }

        if (table) {
          table.classList.add('neo-packages-table');
          var head = $('tr.cbi-section-table-titles', table);
          if (head && !head.querySelector('.neo-pkg-status-head')) {
            var th = document.createElement('th');
            th.className = 'th center neo-pkg-status-head';
            th.textContent = t('statusCol');
            var actionHead = head.querySelector('.cbi-section-actions') || head.lastElementChild;
            head.insertBefore(th, actionHead);
          } else if (head) {
            head.querySelector('.neo-pkg-status-head').textContent = t('statusCol');
          }

          var query = '';
          var filterInput = $('input[name="filter"]', host);
          if (softwarePreview() && filterInput) query = filterInput.value.toLowerCase();

          $$('tr', table).forEach(function (tr) {
            if (tr.classList.contains('cbi-section-table-titles')) return;
            var cells = $$(':scope > td', tr);
            if (cells.length < 5) return;
            var btn = tr.querySelector('.cbi-section-actions .btn, td:last-child .btn');
            var st = rowState(btn, mode);
            tr.setAttribute('data-neo-pkg-state', st.key);
            tr.classList.toggle('neo-row-update', st.key === 'update');
            tr.classList.toggle('neo-row-installed', st.key === 'installed' || st.key === 'uptodate');
            tr.classList.toggle('neo-row-available', st.key === 'available');

            cells[0].classList.add('neo-pkg-name');
            cells[1].classList.add('neo-pkg-version', 'neo-ltr');
            cells[2].classList.add('neo-pkg-size', 'neo-ltr');
            cells[3].classList.add('neo-pkg-desc');
            cells[cells.length - 1].classList.add('neo-pkg-action');
            if (!cells[0].querySelector('.neo-pkg-icon')) {
              var icon = document.createElement('span');
              icon.className = 'neo-pkg-icon';
              icon.innerHTML = pkgIconSvg();
              cells[0].insertBefore(icon, cells[0].firstChild);
            }
            var statusCell = tr.querySelector(':scope > td.neo-pkg-status-cell');
            if (!statusCell) {
              statusCell = document.createElement('td');
              statusCell.className = 'td center neo-pkg-status-cell';
              tr.insertBefore(statusCell, cells[cells.length - 1]);
            }
            var badge = '<span class="neo-pkg-badge is-' + st.key + '"><i aria-hidden="true"></i>' + esc(st.label) + '</span>';
            if (statusCell.__html !== badge) { statusCell.__html = badge; statusCell.innerHTML = badge; }

            if (softwarePreview()) {
              var modes = (tr.getAttribute('data-modes') || '').split(/\s+/);
              var visible = modes.indexOf(mode) !== -1 &&
                (!query || cleanCell(tr).toLowerCase().indexOf(query) !== -1);
              tr.style.display = visible ? '' : 'none';
            }
          });

          var summary = $('#neo-software-summary');
          if (!summary) {
            summary = document.createElement('div');
            summary.id = 'neo-software-summary';
            table.parentNode.insertBefore(summary, table.nextSibling);
          }
          var pagerText = cleanCell($('.controls > .pager .text', host));
          var updatesTab = tabmenu ? $('li[data-mode="updates"]', tabmenu) : null;
          var updatesCount = updatesTab ? updatesTab.getAttribute('data-neo-count') : null;
          var visibleRows = $$('tr[data-neo-pkg-state]', table).filter(function (tr) { return tr.style.display !== 'none'; }).length;
          var left = pagerText || (t('showingPackages') + ' ' + visibleRows);
          var summaryHtml = '<span>' + esc(left) + '</span>' +
            (updatesCount != null && updatesCount !== ''
              ? '<span class="neo-updates-note"><i aria-hidden="true"></i>' + esc(updatesCount) + ' ' + esc(t('updatesAvailable')) + '</span>' : '');
          if (summary.__html !== summaryHtml) { summary.__html = summaryHtml; morphHtml(summary, summaryHtml); }
        }

        if (softwarePreview() && !sampleModalOpened && /[?&]modal=1(?:&|$)/.test(location.search || '')) {
          sampleModalOpened = true;
          setTimeout(function () {
            var first = $('#packages tr[data-neo-pkg-state="update"] .btn[data-package]') ||
                        $('#packages .btn[data-package]');
            if (first) openSamplePkgModal(first);
          }, 60);
        }
      } finally {
        softwareBuilding = false;
        observeSoftware();
      }
    }

    function observeSoftware() {
      if (!window.MutationObserver || !isSoftwarePage()) return;
      if (!softwareObserver) {
        softwareObserver = new MutationObserver(function () {
          if (softwareBuilding) return;
          clearTimeout(softwareTimer);
          softwareTimer = setTimeout(function () { buildSoftware(); }, 40);
        });
      }
      var table = $('#packages');
      var tabmenu = $('.cbi-tabmenu.mode, .cbi-tabmenu, ul.tabs');
      if (table) softwareObserver.observe(table, { childList: true, subtree: true });
      if (tabmenu) softwareObserver.observe(tabmenu, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }

    function capturePkg(el) {
      var name = el.getAttribute('data-package') || '';
      var action = el.getAttribute('data-action') || el.getAttribute('data-command') || '';
      var row = el.closest ? el.closest('tr') : null;
      var modal = el.closest ? el.closest('.modal') : null;
      var prev = (lastPkg && lastPkg.name === name) ? lastPkg : {};
      var info = {
        name: name || prev.name || '',
        action: action || prev.action || '',
        from: prev.from || '', to: prev.to || '',
        size: prev.size || '', deps: prev.deps || ''
      };
      if (row) {
        var cells = $$(':scope > td', row);
        var ver = cells.length > 1 ? cleanCell(cells[1]) : '';
        var parts = ver.split(/\s*(?:»|->|→)\s*/);
        if (parts.length > 1) { info.from = parts[0]; info.to = parts[1]; }
        else if (action === 'upgrade') info.from = ver;
        else if (action === 'install') info.to = ver;
        else if (!info.from) info.from = ver;
        if (cells.length > 2) info.size = cleanCell(cells[2]);
        info.deps = row.getAttribute('data-deps') || info.deps;
      }
      if (modal && !row) {
        $$('li', modal).forEach(function (li) {
          var txt = cleanCell(li);
          var m = txt.match(/^(?:Version|نسخه)\s*:\s*(.+)$/i);
          if (m && !info.to) info.to = m[1];
          m = txt.match(/^(?:Size|حجم)\s*:\s*(.+)$/i);
          if (m) info.size = m[1];
        });
        var depNames = $$('ul.deps > li', modal).map(function (li) {
          return cleanCell(li).replace(/\s*\([^)]*\)\s*(Installed|Not installed|Needs upgrade|Version incompatible|Not available).*$/i, '').trim();
        }).filter(function (x) { return !!x; });
        if (depNames.length) info.deps = depNames.join(', ');
      }
      if (!name && action === 'update') info = { name: '', action: 'update', from: '', to: '', size: '', deps: '' };
      lastPkg = info;
      return info;
    }

    function openSamplePkgModal(el) {
      var info = capturePkg(el);
      var ov = document.getElementById('modal_overlay');
      if (!ov) return;
      var actionWord = info.action === 'upgrade' ? 'Upgrading' : (info.action === 'remove' ? 'Removing' : 'Installing');
      var log = [
        'Sample data — no package operation is running.',
        actionWord + ' ' + (info.name || 'package') + (info.to ? ' (' + info.to + ')' : '') + ' …',
        'Downloading package archive …',
        'Installing package files …'
      ].join('\n');
      ov.innerHTML =
        '<div class="modal" data-neo-sample="1" data-neo-elapsed-offset="37">' +
          '<h4>Executing package manager</h4>' +
          '<p class="spinning">Waiting for the sample command to complete…</p>' +
          '<pre>' + esc(log) + '</pre>' +
          '<div class="button-row"><div class="btn" data-neo-sample-dismiss="1">Dismiss</div></div>' +
        '</div>';
      body.classList.add('modal-overlay-active');
      pkgState = null;
      enhancePkg();
    }

    document.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-package], [data-command]') : null;
      if (!el) return;
      if (softwarePreview() && isSoftwarePage()) {
        ev.preventDefault();
        ev.stopPropagation();
        if (el.getAttribute('data-package')) openSamplePkgModal(el);
        return;
      }
      capturePkg(el);
    }, true);

    document.addEventListener('click', function (ev) {
      var dismiss = ev.target && ev.target.closest ? ev.target.closest('[data-neo-sample-dismiss]') : null;
      if (!dismiss) return;
      body.classList.remove('modal-overlay-active');
      var ov = document.getElementById('modal_overlay');
      if (ov) ov.innerHTML = '<div class="modal"></div>';
      pkgState = null;
      stopPkgTimer();
    });

    function detectStage(logText, running) {
      if (!running) return 4;
      if (/Configuring|configuring/i.test(logText)) return 3;
      if (/Installing|Unpacking|Upgrading|installing|upgrading/i.test(logText)) return 2;
      if (/Downloading|Fetching|downloading|fetching/i.test(logText)) return 1;
      return 0;
    }

    function refreshPkgPanel() {
      var ov = document.getElementById('modal_overlay');
      if (!ov) return;
      var modal = ov.querySelector(':scope > .modal');
      var panel = $('#neo-pkg-panel');
      if (!modal || !modal.classList.contains('neo-exec')) { if (panel) panel.remove(); stopPkgTimer(); return; }
      if (!panel) return;
      var logEls = $$('pre', modal).filter(function (p) { return !panel.contains(p); });
      var logText = logEls.map(function (p) { return p.textContent || ''; }).join('\n').trim();
      var running = !!modal.querySelector('.spinning');
      var failed = !!modal.querySelector('pre.errors') || /failed with code|Unable to execute/i.test(modal.textContent || '');
      var stage = pkgState ? pkgState.stage : 0;
      if (running || !pkgState) {
        stage = detectStage(logText, running);
        if (pkgState) pkgState.stage = stage;
      }
      var names = ['stageDownload', 'stageInstall', 'stageConfigure']; stage = Math.max(0, Math.min(2, stage - 1)); if (!running && !failed) stage = 2;
      var pctMatch = logText.match(/(\d{1,3}(?:\.\d+)?)\s*%/);
      var state = failed ? 'error' : (running ? 'running' : 'done');
      if (!running && !failed) stage = 4;
      panel.setAttribute('data-state', state);
      var stagesHtml = '';
      names.forEach(function (key, idx) {
        var cls = idx < stage ? 'done' : (idx === stage && running && !failed ? 'active' : '');
        if (idx === stage && failed) cls = 'failed';
        if (!running && !failed) cls = 'done';
        var stText = cls === 'done' ? t('done') : (cls === 'active' ? t('inActive') : (cls === 'failed' ? t('failed') : t('waiting')));
        stagesHtml += '<li class="neo-stage ' + cls + '"><i aria-hidden="true"></i><span>' + esc(t(key)) + '</span><small>' + esc(stText) + '</small></li>';
      });
      var ring, bar;
      if (pctMatch && running) {
        var pct = Math.max(0, Math.min(100, parseFloat(pctMatch[1])));
        ring = '<div class="neo-ring neo-ring-det" style="--neo-pct:' + pct + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><span>' + pct.toFixed(0) + '%</span><small>' + esc(t(names[stage])) + '</small></div>';
        bar = '<div class="neo-pkg-progress is-det" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><i style="width:' + pct + '%"></i></div>';
      } else {
        ring = '<div class="neo-ring neo-ring-indet" role="img" aria-label="' + esc(t('indeterminate')) + '"><span>' + (failed ? '!' : (running ? '…' : '✓')) + '</span><small>' + esc(failed ? t('failed') : (running ? t(names[stage]) : t('done'))) + '</small></div>';
        bar = '<div class="neo-pkg-progress' + (running ? ' is-indet' : (failed ? ' is-error' : ' is-done')) + '" aria-hidden="true"><i></i></div>';
      }
      var action = lastPkg ? lastPkg.action : '';
      var title = action === 'upgrade' ? t('updatingPackage')
        : action === 'install' ? t('installingPackage')
        : action === 'remove' ? t('removingPackage')
        : action === 'update' ? t('updatingLists') : t('pkgTitle');
      var sub = '';
      if (lastPkg && lastPkg.name) {
        sub = '<b class="neo-ltr">' + esc(lastPkg.name) + '</b>';
        if (lastPkg.from || lastPkg.to) {
          sub += '<span class="neo-pkg-versions neo-ltr">' +
            (lastPkg.from ? '<span class="neo-ver-chip">' + esc(lastPkg.from) + '</span>' : '') +
            (lastPkg.from && lastPkg.to ? '<i aria-hidden="true">→</i>' : '') +
            (lastPkg.to ? '<span class="neo-ver-chip is-to">' + esc(lastPkg.to) + '</span>' : '') + '</span>';
        }
      }
      var elapsed = pkgState ? Math.max(0, Math.floor((Date.now() - pkgState.start) / 1000)) : 0;
      var mm = ('0' + Math.floor(elapsed / 60)).slice(-2), ss = ('0' + (elapsed % 60)).slice(-2);
      var deps = lastPkg && lastPkg.deps ? lastPkg.deps : '';
      var depCount = deps ? deps.split(',').filter(function (x) { return x.trim(); }).length : 0;
      var phtml =
        '<div class="neo-pkg-head">' +
          '<span class="neo-pkg-cube" aria-hidden="true">' + pkgIconSvg() + '</span>' +
          '<div class="neo-pkg-title"><strong>' + esc(title) + '</strong>' + sub + '</div>' +
          '<span class="neo-live-badge"><i aria-hidden="true"></i>' + esc(state === 'running' ? t('liveBadge') : (state === 'error' ? t('failed') : t('done'))) + '</span>' +
        '</div>' +
        '<div class="neo-pkg-body">' + ring +
          '<div class="neo-pkg-side"><ol class="neo-stages">' + stagesHtml + '</ol></div>' +
        '</div>' + bar +
        '<div class="neo-pkg-meta-grid">' +
          '<span><small>' + esc(t('elapsed')) + '</small><b class="neo-ltr" data-neo-elapsed>' + mm + ':' + ss + '</b></span>' +
          '<span><small>' + esc(t('packageSize')) + '</small><b class="neo-ltr">' + esc(lastPkg && lastPkg.size ? lastPkg.size : '—') + '</b></span>' +
          '<span><small>' + esc(t('dependencies')) + '</small><b>' + esc(depCount ? depCount + ' · ' + deps : t('notReported')) + '</b></span>' +
        '</div>' +
        (state === 'error' ? '<p class="neo-pkg-msg neo-pkg-error">' + esc(t('errorHint')) + '</p>'
          : (state === 'done' ? '<p class="neo-pkg-msg neo-pkg-ok"><span class="neo-check" aria-hidden="true"></span>' + esc(t('successHint')) + '</p>' : '')) +
        '<details class="neo-pkg-log" open><summary>' + esc(t('liveLog')) + '</summary>' +
          '<button type="button" class="btn neo-pkg-copy">' + esc(t('copyLog')) + '</button>' +
          '<pre class="neo-ltr">' + esc(logText || t('noOutput')) + '</pre></details>' +
        '<div class="neo-pkg-actions">' +
          '<button type="button" class="btn neo-pkg-details">' + esc(t('viewLog')) + '</button>' +
          (running ? '<button type="button" class="btn" disabled title="' + esc(t('cancelBlocked')) + '">' + esc(t('cancel')) + '</button>'
            : '<button type="button" class="btn neo-pkg-close">' + esc(t('close')) + '</button>') +
        '</div>' +
        (running ? '<p class="neo-pkg-hint">' + esc(t('cancelBlocked')) + '</p>' : '');
      if (panel.__html !== phtml) {
        var wasOpen = panel.querySelector('.neo-pkg-log');
        var keepOpen = wasOpen ? wasOpen.open : true;
        panel.__html = phtml;
        morphHtml(panel, phtml);
        var logBox = panel.querySelector('.neo-pkg-log');
        if (logBox) logBox.open = keepOpen;
      }
      var closeBtn = panel.querySelector('.neo-pkg-close');
      if (closeBtn && !closeBtn.__neoBound) {
        closeBtn.__neoBound = true;
        closeBtn.addEventListener('click', function () {
          var dismiss = $$('.button-row .btn, .right .btn', modal).filter(function (b) { return /dismiss|close/i.test(b.textContent || ''); })[0];
          if (dismiss) dismiss.click();
        });
      }
      var detBtn = panel.querySelector('.neo-pkg-details');
      if (detBtn && !detBtn.__neoBound) {
        detBtn.__neoBound = true;
        detBtn.addEventListener('click', function () {
          var d = panel.querySelector('.neo-pkg-log');
          if (d) {
            d.open = !d.open;
            detBtn.textContent = d.open ? t('hideLog') : t('viewLog');
          }
        });
      }
      var copyBtn = panel.querySelector('.neo-pkg-copy');
      if (copyBtn && !copyBtn.__neoBound) {
        copyBtn.__neoBound = true;
        copyBtn.addEventListener('click', function () {
          var pre = panel.querySelector('.neo-pkg-log pre');
          if (pre && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(pre.textContent || '').then(function () {
              copyBtn.textContent = t('copied');
            }).catch(function () {});
          }
        });
      }
      panel.setAttribute('data-stage', String(stage));
    }

    function startPkgTimer() {
      if (pkgTimer) return;
      pkgTimer = setInterval(function () {
        var panel = $('#neo-pkg-panel');
        if (!panel || !pkgState || panel.getAttribute('data-state') !== 'running') { stopPkgTimer(); return; }
        var el = panel.querySelector('[data-neo-elapsed]');
        if (!el) return;
        var s = Math.max(0, Math.floor((Date.now() - pkgState.start) / 1000));
        el.textContent = ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2);
      }, 1000);
    }
    function stopPkgTimer() { if (pkgTimer) { clearInterval(pkgTimer); pkgTimer = 0; } }

    function enhancePkg() {
      var ov = document.getElementById('modal_overlay');
      if (!ov) return;
      var modal = ov.querySelector(':scope > .modal');
      if (!modal) { pkgState = null; stopPkgTimer(); return; }
      var text = modal.textContent || '';
      var hasSpinner = !!modal.querySelector('.spinning');
      var hasPre = !!modal.querySelector('pre');
      var opText = /Executing package manager|Waiting for the|apk\s+(add|del|upgrade|update|fix|info)|opkg\s+(install|remove|upgrade|update)/i.test(text) || /package-manager-call/.test(text);
      var finished = !hasSpinner && (hasPre || /Dismiss|Errors|failed with code/i.test(text)) && opText;
      if (!hasSpinner && !opText && !finished) {
        if (modal.classList.contains('neo-exec')) modal.classList.remove('neo-exec');
        pkgState = null; stopPkgTimer();
        return;
      }
      if (!pkgState) {
        var offset = parseInt(modal.getAttribute('data-neo-elapsed-offset') || '0', 10) || 0;
        pkgState = { start: Date.now() - offset * 1000, stage: 0 };
      }
      modal.classList.add('neo-exec');
      var panel = document.getElementById('neo-pkg-panel');
      if (!panel || !modal.contains(panel)) {
        if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
        panel = document.createElement('div');
        panel.id = 'neo-pkg-panel';
        panel.className = 'neo-pkg-panel';
        panel.setAttribute('role', 'status');
        var h4 = modal.querySelector('h4');
        if (h4 && h4.nextSibling) modal.insertBefore(panel, h4.nextSibling);
        else if (h4) modal.appendChild(panel);
        else modal.insertBefore(panel, modal.firstChild);
      }
      refreshPkgPanel();
      if (hasSpinner) startPkgTimer();
    }

    var modalTries = 0;
    function watchModal() {
      var ov = document.getElementById('modal_overlay');
      if (!ov) { if (modalTries++ < 50) setTimeout(watchModal, 200); return; }
      enhancePkg();
      if (window.MutationObserver) {
        new MutationObserver(function () { enhancePkg(); }).observe(ov, { childList: true, subtree: true, characterData: true });
      }
    }

    function watchPackages() {
      if (!isSoftwarePage()) return;
      buildSoftware(true);
      observeSoftware();
    }


    /* ---------------- 6b. System > System settings cards ----------------
     * Progressive enhancement only: LuCI's real tab panes, fields and page
     * actions stay in place and keep their handlers. The panes are presented
     * as glass cards (all visible on desktop, like reference 04) instead of
     * being removed or replaced. Theme-owned appearance controls are clearly
     * separated from UCI settings and never trigger Save/Apply. */
    var systemBuilding = false;
    var systemObserver = null;
    var systemTimer = 0;

    function systemPreview() {
      return body.getAttribute('data-neo-preview') === 'system-sample';
    }

    function systemIcon(kind) {
      var paths = {
        general: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
        logging: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
        timesync: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
        language: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>'
      };
      return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[kind] || paths.general) + '</svg>';
    }

    function buildSystem(force) {
      if (!isSystemPage() || systemBuilding) return;
      var host = $('#maincontent');
      if (!host) return;
      var map = $('.cbi-map', host);
      var section = map ? $('.cbi-section-node-tabbed, .cbi-section-node, .cbi-section', map) : null;
      if (!map || !section) return;
      systemBuilding = true;
      if (systemObserver) systemObserver.disconnect();
      try {
        body.classList.add('neo-system-page');
        host.classList.add('neo-system-host');
        map.classList.add('neo-system-map');
        section.classList.add('neo-system-grid');

        var hero = $('#neo-system-hero');
        if (!hero) {
          hero = document.createElement('div');
          hero.id = 'neo-system-hero';
          hero.className = 'neo-system-hero';
          var h2 = $('h2', map);
          if (h2 && h2.parentNode) h2.parentNode.insertBefore(hero, h2);
          else map.insertBefore(hero, map.firstChild);
        }
        morphHtml(hero,
          '<div class="neo-system-crumbs"><span>' + esc(t('system')) + '</span><i aria-hidden="true">›</i><strong>' + esc(t('systemSettings')) + '</strong></div>' +
          (systemPreview() ? '<span class="neo-sample-badge" title="' + esc(t('sampleSystemPreview')) + '">' + esc(t('sampleData')) + '</span>' : ''));

        var descr = $('.cbi-map-descr', map);
        if (descr) {
          var sub = descr.querySelector('.neo-system-sub');
          if (!sub) {
            sub = document.createElement('div');
            sub.className = 'neo-system-sub';
            descr.appendChild(sub);
          }
          /* Avoid duplicating LuCI's own description when it already says
           * the same thing; only add the Save & Apply hint then. */
          var original = (descr.textContent || '').replace(sub.textContent || '', '').trim();
          sub.textContent = original ? t('unsavedHint') : t('systemSub') + ' ' + t('unsavedHint');
        }

        var tabmenu = $('.cbi-tabmenu', section);
        if (tabmenu) tabmenu.classList.add('neo-system-tabs');

        var meta = {
          general: [t('generalSettings'), t('hostLocalization')],
          logging: [t('loggingSettings'), t('systemLog')],
          timesync: [t('timeSync'), t('ntpBadge')],
          language: [t('languageStyle'), t('appearanceBadge')]
        };
        var panes = $$('[data-tab]', section).filter(function (el) {
          return el.querySelector('.cbi-value') && !el.classList.contains('cbi-tabmenu');
        });
        /* Fallback for LuCI builds whose panes carry no data-tab: use direct
         * section children that contain form values. */
        if (!panes.length) {
          panes = $$(':scope > div', section).filter(function (el) {
            return el.querySelector(':scope > .cbi-value');
          });
        }
        panes.forEach(function (pane, idx) {
          var key = (pane.getAttribute('data-tab') || '').toLowerCase();
          if (!meta[key]) {
            var text = (pane.textContent || '').toLowerCase();
            if (/ntp|time synchronization/.test(text)) key = 'timesync';
            else if (/language|design|style/.test(text)) key = 'language';
            else if (/log/.test(text)) key = 'logging';
            else key = idx === 0 ? 'general' : 'extra-' + idx;
          }
          pane.classList.add('neo-system-card', 'neo-system-card-' + key);
          pane.setAttribute('data-neo-system-card', key);
          var head = pane.querySelector(':scope > .neo-system-card-head');
          if (!head) {
            head = document.createElement('div');
            head.className = 'neo-system-card-head';
            pane.insertBefore(head, pane.firstChild);
          }
          var title = meta[key] ? meta[key][0] : (pane.getAttribute('data-tab-title') || key);
          var badge = meta[key] ? meta[key][1] : '';
          head.innerHTML = '<span class="neo-system-icon neo-system-icon-' + esc(key) + '">' + systemIcon(key) + '</span>' +
            '<h3>' + esc(title) + '</h3>' + (badge ? '<span class="neo-system-badge">' + esc(badge) + '</span>' : '');
          $$('.cbi-value', pane).forEach(function (value) { value.classList.add('neo-system-value'); });
        });

        /* Theme-owned appearance controls inside Language and Style. These
         * mirror the header controls, apply immediately, and are labelled so
         * they cannot be mistaken for UCI fields saved by Save & Apply. */
        var langPane = section.querySelector('[data-neo-system-card="language"]');
        if (langPane) {
          var appearance = langPane.querySelector(':scope > .neo-appearance');
          if (!appearance) {
            appearance = document.createElement('div');
            appearance.className = 'neo-appearance';
            langPane.appendChild(appearance);
          }
          morphHtml(appearance,
            '<div class="neo-appearance-head"><strong>' + esc(t('neoAppearance')) + '</strong><small>' + esc(t('appearanceNote')) + '</small></div>' +
            '<div class="neo-appearance-row"><span>' + esc(t('language')) + ' / زبان</span><div class="neo-segmented" role="group" aria-label="' + esc(t('language')) + '">' +
              '<button type="button" data-neo-set-lang="fa" class="' + (lang === 'fa' ? 'is-active' : '') + '">فارسی</button>' +
              '<button type="button" data-neo-set-lang="en" class="' + (lang === 'en' ? 'is-active' : '') + '">English</button></div></div>' +
            '<div class="neo-appearance-row"><span>' + esc(t('fontSize')) + '</span><div class="neo-segmented neo-segmented-font" role="group" aria-label="' + esc(t('fontSize')) + '">' +
              '<button type="button" data-neo-set-font="compact" class="' + (font === 'compact' ? 'is-active' : '') + '">A−</button>' +
              '<button type="button" data-neo-set-font="normal" class="' + (font === 'normal' ? 'is-active' : '') + '">A</button>' +
              '<button type="button" data-neo-set-font="large" class="' + (font === 'large' ? 'is-active' : '') + '">A+</button></div></div>');
          $$('[data-neo-set-lang]', appearance).forEach(function (btn) {
            btn.addEventListener('click', function () {
              lang = btn.getAttribute('data-neo-set-lang') === 'fa' ? 'fa' : 'en';
              storeSet(K_LANG, lang); applyLang(); tickClock();
            });
          });
          $$('[data-neo-set-font]', appearance).forEach(function (btn) {
            btn.addEventListener('click', function () {
              font = btn.getAttribute('data-neo-set-font');
              storeSet(K_FONT, font); applyFont();
            });
          });
        }

        var actions = $('.cbi-page-actions', host);
        if (actions) {
          actions.classList.add('neo-system-actions');
          $$('.btn, button, input[type="submit"]', actions).forEach(function (btn) {
            var label = (btn.textContent || btn.value || '').toLowerCase();
            if (/save\s*&\s*apply|apply/.test(label)) btn.classList.add('neo-action-apply');
            else if (/save/.test(label)) btn.classList.add('neo-action-save');
            else if (/reset/.test(label)) btn.classList.add('neo-action-reset');
          });
        }
      } catch (e) {
        /* Original LuCI form remains usable if enhancement fails. */
      } finally {
        systemBuilding = false;
        observeSystem();
      }
    }

    function observeSystem() {
      if (!isSystemPage() || !window.MutationObserver) return;
      var host = $('#maincontent');
      if (!host) return;
      if (!systemObserver) {
        systemObserver = new MutationObserver(function () {
          if (systemBuilding) return;
          clearTimeout(systemTimer);
          systemTimer = setTimeout(function () { buildSystem(true); }, 60);
        });
      }
      systemObserver.observe(host, { childList: true, subtree: true });
    }

    function watchSystem() {
      if (!isSystemPage()) return;
      buildSystem(true);
      observeSystem();
    }


    /* ---------------- 6c. Services glass cards ----------------
     * Cards are navigation/status summaries only. On a real router they are
     * derived from the actual Services submenu and never claim a service is
     * running. The offline preview uses clearly labelled sample cards. The
     * original LuCI form, fields and buttons below remain untouched. */
    var servicesBuilding = false;
    var servicesObserver = null;
    var servicesTimer = 0;

    function servicesPreview() {
      return body.getAttribute('data-neo-preview') === 'services-sample';
    }

    function serviceKind(text) {
      text = String(text || '').toLowerCase();
      if (/vpn|wireguard|openvpn|passwall|sing-box|xray/.test(text)) return 'vpn';
      if (/dns|adguard|https-dns|dnscrypt/.test(text)) return 'dns';
      if (/dynamic dns|ddns/.test(text)) return 'ddns';
      if (/upnp|miniupnp/.test(text)) return 'upnp';
      if (/wake|wol/.test(text)) return 'wol';
      return 'service';
    }

    function serviceIcon(kind) {
      var paths = {
        vpn: '<path d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6z"/><circle cx="12" cy="11" r="2.4"/><path d="M12 13.4V17"/>',
        dns: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
        ddns: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v5h-5"/>',
        upnp: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.5-3.6M8.2 13.2l7.5 3.6"/>',
        wol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9L19 19M19 5l-2.1 2.1M7.1 16.9L5 19"/>',
        service: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'
      };
      return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[kind] || paths.service) + '</svg>';
    }

    function serviceEntries() {
      if (servicesPreview()) {
        return [
          { kind: 'vpn', title: 'VPN', sub: 'WireGuard / OpenVPN client', state: t('notConfigured'), href: '#', sample: true, wide: true,
            rows: [['Protocol', '—'], ['Profile / Config', t('notConfigured')], ['Ping', '—'], ['Tunnel', '—'], ['Uptime', '—']],
            note: 'Sample preview only — no tunnel is connected.', log: ['[sample] No VPN profile configured', '[sample] No tunnel state reported by LuCI'] },
          { kind: 'dns', title: 'DNS protection', sub: 'Resolver / encrypted DNS', state: t('sampleState'), href: '#', sample: true,
            rows: [['Resolver', 'Sample'], ['Upstream', 'Not reported'], ['Queries', '—'], ['Blocked', '—']],
            note: 'No DNS service is claimed active.' },
          { kind: 'ddns', title: 'Dynamic DNS', sub: 'ddns-scripts', state: t('sampleState'), href: '#', sample: true,
            rows: [['Provider', 'Sample'], ['Hostname', '—'], ['Last update', '—']],
            note: 'Open the real LuCI page to configure.' },
          { kind: 'upnp', title: 'UPnP', sub: 'MiniUPnPd / NAT-PMP', state: t('sampleState'), href: '#', sample: true,
            rows: [['Service', 'Not reported'], ['Mappings', '—'], ['Lease duration', '—']],
            note: 'No port mapping is claimed active.' },
          { kind: 'wol', title: 'Wake on LAN', sub: 'Send Magic Packet', state: t('sampleState'), href: '#', sample: true,
            rows: [['Device', 'Select in LuCI'], ['Interface', '—']],
            note: 'No wake packet will be sent in preview.' }
        ];
      }
      var links = $$('#tabmenu a[href*="/services"], #topmenu li[data-neo-tab="services"] .dropdown-menu a');
      var seen = {}, out = [];
      links.forEach(function (a) {
        var href = a.getAttribute('href') || '';
        var title = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (!href || !title || seen[href]) return;
        seen[href] = 1;
        out.push({ kind: serviceKind(title + ' ' + href), title: title, sub: t('servicePage'),
          state: a.classList.contains('active') || (a.parentNode && a.parentNode.classList.contains('active')) ? t('configure') : t('openService'),
          href: href, sample: false, rows: [], note: t('originalServiceForm') });
      });
      return out;
    }

    function buildServices(force) {
      if (!isServicesPage() || servicesBuilding) return;
      var host = $('#maincontent');
      if (!host) return;
      servicesBuilding = true;
      if (servicesObserver) servicesObserver.disconnect();
      try {
        body.classList.add('neo-services-page');
        host.classList.add('neo-services-host');
        var map = $('.cbi-map', host);
        if (map) map.classList.add('neo-services-map');
        $$('.cbi-section', host).forEach(function (section) { section.classList.add('neo-service-form-card'); });
        var actions = $('.cbi-page-actions', host);
        if (actions) actions.classList.add('neo-services-actions');

        var hero = $('#neo-services-hero');
        if (!hero) {
          hero = document.createElement('div');
          hero.id = 'neo-services-hero';
          hero.className = 'neo-services-hero';
          var tabmenu = $('#tabmenu', host);
          if (tabmenu && tabmenu.parentNode === host) host.insertBefore(hero, tabmenu.nextSibling);
          else host.insertBefore(hero, host.firstChild);
        }
        morphHtml(hero,
          '<div class="neo-services-title"><span class="neo-services-title-icon">' + serviceIcon('service') + '</span>' +
          '<div><div class="neo-services-crumbs"><span>' + esc(t('services')) + '</span></div>' +
          '<h1>' + esc(t('services')) + '</h1><p>' + esc(t('servicesSub')) + '</p></div></div>' +
          (servicesPreview() ? '<span class="neo-sample-badge" title="' + esc(t('sampleServicesPreview')) + '">' + esc(t('sampleData')) + '</span>' : ''));

        var dash = $('#neo-services-dashboard');
        if (!dash) {
          dash = document.createElement('section');
          dash.id = 'neo-services-dashboard';
          dash.className = 'neo-services-dashboard';
          hero.parentNode.insertBefore(dash, hero.nextSibling);
        }
        var entries = serviceEntries();
        dash.setAttribute('data-neo-sample', servicesPreview() ? 'true' : 'false');
        morphHtml(dash, entries.map(function (entry, idx) {
          var rows = (entry.rows || []).map(function (row) {
            return '<div class="neo-service-row"><span>' + esc(row[0]) + '</span><strong>' + esc(row[1]) + '</strong></div>';
          }).join('');
          var button = entry.sample ?
            '<button type="button" class="btn neo-service-open" disabled>' + esc(t('configure')) + ' · ' + esc(t('sampleData')) + '</button>' :
            '<a class="btn neo-service-open" href="' + esc(entry.href) + '">' + esc(t('openService')) + '</a>';
          return '<article class="neo-service-card neo-service-' + esc(entry.kind) + (entry.wide ? ' neo-service-wide' : '') + '" data-neo-service-card="' + esc(entry.kind) + '">' +
            '<div class="neo-service-head"><span class="neo-service-icon">' + serviceIcon(entry.kind) + '</span>' +
            '<div class="neo-service-heading"><h2>' + esc(entry.title) + '</h2><p>' + esc(entry.sub) + '</p></div>' +
            '<span class="neo-service-state"><i></i>' + esc(entry.state) + '</span>' +
            '<span class="neo-service-switch" aria-hidden="true"><i></i></span></div>' +
            (rows ? '<div class="neo-service-rows">' + rows + '</div>' : '') +
            (entry.log ? '<div class="neo-service-log"><div class="neo-service-log-head"><span>Service Logs</span><span>' + esc(t('sampleData')) + '</span></div>' +
              entry.log.map(function (line) { return '<code>' + esc(line) + '</code>'; }).join('') + '</div>' : '') +
            '<div class="neo-service-foot"><span>' + esc(entry.note || '') + '</span>' + button + '</div></article>';
        }).join(''));
      } catch (e) {
        /* Original LuCI service page remains usable if enhancement fails. */
      } finally {
        servicesBuilding = false;
        observeServices();
      }
    }

    function observeServices() {
      if (!isServicesPage() || !window.MutationObserver) return;
      var host = $('#maincontent');
      if (!host) return;
      if (!servicesObserver) {
        servicesObserver = new MutationObserver(function (mutations) {
          if (servicesBuilding) return;
          var relevant = mutations.some(function (m) {
            return !(m.target && m.target.closest && m.target.closest('#neo-services-hero, #neo-services-dashboard'));
          });
          if (!relevant) return;
          clearTimeout(servicesTimer);
          servicesTimer = setTimeout(function () { buildServices(true); }, 60);
        });
      }
      servicesObserver.observe(host, { childList: true, subtree: true });
    }

    function watchServices() {
      if (!isServicesPage()) return;
      buildServices(true);
      observeServices();
    }


    /* ---------------- 6d. Status > Logs glass viewer ----------------
     * The viewer is inserted above LuCI's original log controls and raw
     * textarea; nothing original is removed. On a real router rows are
     * parsed only from that textarea. The offline preview opts in to
     * clearly-labelled sample rows. Pause stops this view refreshing;
     * it does not stop LuCI polling or any router service. */
    var logsBuilding = false;
    var logsObserver = null;
    var logsTimer = 0;
    var logsPollTimer = 0;
    var logsState = { category: 'all', level: 'all', query: '', wrap: true, paused: false, signature: '' };

    function logsPreview() {
      return body.getAttribute('data-neo-preview') === 'logs-sample';
    }
    function logsIsKernel() {
      return /dmesg|kernel-log/i.test(locationRaw()) || body.getAttribute('data-neo-log-kind') === 'kernel';
    }
    function logIcon() {
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg>';
    }
    function sampleLogRows() {
      var rows = [
        ['2026-12-27 11:24:18', 'info', 'kernel', 'sample: network device link state reported'],
        ['2026-12-27 11:24:02', 'info', 'syslog', 'sample: scheduled maintenance check completed'],
        ['2026-12-27 11:23:41', 'info', 'netifd', 'sample: interface state refreshed'],
        ['2026-12-27 11:23:16', 'warn', 'dnsmasq', 'sample: upstream resolver response was slow'],
        ['2026-12-27 11:22:58', 'info', 'hostapd', 'sample: wireless radio state reported'],
        ['2026-12-27 11:22:31', 'info', 'firewall', 'sample: ruleset status checked'],
        ['2026-12-27 11:22:07', 'error', 'vpn', 'sample: tunnel profile is not configured'],
        ['2026-12-27 11:21:44', 'info', 'dhcp', 'sample: lease table refreshed'],
        ['2026-12-27 11:21:19', 'info', 'kernel', 'sample: module state checked'],
        ['2026-12-27 11:20:52', 'warn', 'wireless', 'sample: channel utilisation is elevated'],
        ['2026-12-27 11:20:26', 'info', 'system', 'sample: time synchronisation status reported'],
        ['2026-12-27 11:19:58', 'info', 'netifd', 'sample: route table refreshed'],
        ['2026-12-27 11:19:33', 'error', 'network', 'sample: upstream check did not complete'],
        ['2026-12-27 11:19:05', 'info', 'syslog', 'sample: log buffer rotated'],
        ['2026-12-27 11:18:41', 'info', 'dnsmasq', 'sample: cache statistics refreshed'],
        ['2026-12-27 11:18:12', 'info', 'kernel', 'sample: memory pressure is normal'],
        ['2026-12-27 11:17:47', 'warn', 'system', 'sample: configuration backup reminder'],
        ['2026-12-27 11:17:20', 'info', 'firewall', 'sample: zone counters refreshed']
      ];
      return rows.map(function (r) {
        return { time: r[0], level: r[1], source: r[2], message: r[3],
          raw: r[0] + ' ' + r[1].toUpperCase() + ' [' + r[2] + '] ' + r[3], sample: true };
      });
    }
    function logLevel(text) {
      text = String(text || '').toLowerCase();
      if (/(emerg|alert|crit|err|error|failed|failure)/.test(text)) return 'error';
      if (/(warn|warning|notice)/.test(text)) return 'warn';
      return 'info';
    }
    function logCategory(row) {
      var text = (row.source + ' ' + row.message).toLowerCase();
      if (row.level === 'error') return 'errors';
      if (/(vpn|wireguard|openvpn|sing-box|xray|passwall)/.test(text)) return 'vpn';
      if (/(netifd|network|dnsmasq|dhcp|hostapd|wireless|firewall|wan|lan|eth|wlan)/.test(text)) return 'network';
      return 'system';
    }
    function parseLogLine(line) {
      var raw = String(line || '').replace(/\s+$/, '');
      var time = '—', source = logsIsKernel() ? 'kernel' : 'system', message = raw, level = 'info';
      var m = raw.match(/^(\w{3}\s+\w{3}\s+\d+\s+\d{2}:\d{2}:\d{2}\s+\d{4})\s+([a-z0-9_-]+)\.([a-z]+)\s+(.*)$/i) ||
        raw.match(/^(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2})\s+([a-z0-9_-]+)\.([a-z]+)\s+(.*)$/i);
      if (m) {
        time = m[1]; source = m[2]; level = logLevel(m[3]); message = m[4];
      } else if ((m = raw.match(/^\[\s*([0-9.]+)\]\s*(.*)$/))) {
        time = '[' + m[1] + ']'; message = m[2]; level = logLevel(message);
      } else if ((m = raw.match(/^(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2})\s+(INFO|WARN|WARNING|ERROR|ERR)\s+\[([^\]]+)\]\s*(.*)$/i))) {
        time = m[1]; level = logLevel(m[2]); source = m[3]; message = m[4];
      }
      var colon = message.match(/^([A-Za-z0-9_.-]+)(?:\[\d+\])?:\s+(.*)$/);
      if (colon && source === 'system') { source = colon[1]; message = colon[2]; }
      if (level === 'info') level = logLevel(message);
      return { time: time, level: level, source: source, message: message, raw: raw, sample: false };
    }
    function realLogRows() {
      var area = $('#syslog') || $('#dmesg') || $('#content_syslog textarea') || $('#maincontent textarea[readonly]');
      if (!area) return null;
      return String(area.value || area.textContent || '').split(/\n/).filter(function (line) {
        return line.trim() !== '';
      }).map(parseLogLine);
    }
    function logMatchesCategory(row, category) {
      if (category === 'all') return true;
      if (category === 'errors') return row.level === 'error';
      return logCategory(row) === category || (category === 'vpn' && /(vpn|wireguard|openvpn|sing-box|xray|passwall)/.test((row.source + ' ' + row.message).toLowerCase()));
    }
    function filteredLogRows(rows) {
      var q = logsState.query.trim().toLowerCase();
      return rows.filter(function (row) {
        if (!logMatchesCategory(row, logsState.category)) return false;
        if (logsState.level !== 'all' && row.level !== logsState.level) return false;
        if (q && row.raw.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    }
    function logCounts(rows) {
      var counts = { all: rows.length, system: 0, network: 0, vpn: 0, errors: 0 };
      rows.forEach(function (row) { ['system','network','vpn','errors'].forEach(function (c) { if (logMatchesCategory(row, c)) counts[c]++; }); });
      return counts;
    }
    function downloadLogs(rows) {
      var text = rows.map(function (r) { return r.raw; }).join('\n') + '\n';
      var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = logsPreview() ? 'neo-sample-log.txt' : (logsIsKernel() ? 'kernel-log.txt' : 'system-log.txt');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
    }

    function buildLogs(force) {
      if (!isLogsPage() || logsBuilding) return;
      var host = $('#maincontent');
      if (!host) return;
      var rows = logsPreview() ? sampleLogRows() : realLogRows();
      var signature = [lang, logsState.category, logsState.level, logsState.query, logsState.wrap,
        logsState.paused, rows ? rows.length : -1, rows && rows.length ? rows[rows.length - 1].raw : ''].join('|');
      if (!force && signature === logsState.signature && $('#neo-logs-panel')) return;
      if (logsState.paused && $('#neo-logs-panel') && !force) return;
      logsState.signature = signature;
      logsBuilding = true;
      if (logsObserver) logsObserver.disconnect();
      try {
        body.classList.add('neo-logs-page');
        host.classList.add('neo-logs-host');
        var original = $('#content_syslog', host) || $('.cbi-map', host);
        if (original) original.classList.add('neo-logs-original');
        $$('h2', host).forEach(function (h) {
          if (/system log|kernel log/i.test(h.textContent || '')) h.classList.add('neo-logs-original-title');
        });

        var hero = $('#neo-logs-hero');
        if (!hero) {
          hero = document.createElement('div');
          hero.id = 'neo-logs-hero'; hero.className = 'neo-logs-hero';
          var tabmenu = $('#tabmenu', host);
          if (tabmenu && tabmenu.parentNode === host) host.insertBefore(hero, tabmenu.nextSibling);
          else host.insertBefore(hero, host.firstChild);
        }
        var title = logsIsKernel() ? t('kernelLog') : t('systemLogs');
        morphHtml(hero,
          '<div class="neo-logs-title"><span class="neo-logs-title-icon">' + logIcon() + '</span>' +
          '<div><div class="neo-logs-crumbs"><span>' + esc(t('status')) + '</span><i>›</i><span>' + esc(t('logs')) + '</span></div>' +
          '<h1>' + esc(title) + '</h1><p>' + esc(t('logsSub')) + '</p></div></div>' +
          '<div class="neo-logs-hero-actions">' +
          (logsPreview() ? '<span class="neo-sample-badge" title="' + esc(t('sampleLogsPreview')) + '">' + esc(t('sampleData')) + '</span>' : '') +
          '<span class="neo-logs-chip"><small>' + esc(t('logSource')) + '</small><strong>' + esc(logsIsKernel() ? 'Kernel' : 'LuCI') + '</strong></span>' +
          '<span class="neo-logs-chip"><small>' + esc(t('logLines')) + '</small><strong>' + (rows ? rows.length : '—') + '</strong></span>' +
          '<button type="button" class="btn neo-logs-pause" id="neo-logs-pause">' + (logsState.paused ? '▶ ' + esc(t('resumeView')) : '❚❚ ' + esc(t('pauseView'))) + '</button>' +
          '<button type="button" class="btn neo-logs-download" id="neo-logs-download">↓ ' + esc(t('downloadLog')) + '</button></div>');

        var panel = $('#neo-logs-panel');
        if (!panel) {
          panel = document.createElement('section');
          panel.id = 'neo-logs-panel'; panel.className = 'neo-logs-panel';
          hero.parentNode.insertBefore(panel, hero.nextSibling);
        }
        var counts = logCounts(rows || []);
        var shown = filteredLogRows(rows || []);
        var categories = [
          ['all', t('allLogs')], ['system', t('system')], ['network', t('networkLogs')],
          ['vpn', t('vpnLogs')], ['errors', t('errorLogs')]
        ];
        morphHtml(panel,
          '<div class="neo-logs-toolbar"><div class="neo-logs-categories" role="tablist">' +
          categories.map(function (c) {
            return '<button type="button" role="tab" aria-selected="' + (logsState.category === c[0]) +
              '" class="neo-logs-category' + (logsState.category === c[0] ? ' active' : '') +
              '" data-neo-log-category="' + c[0] + '">' + esc(c[1]) + '<span>' + counts[c[0]] + '</span></button>';
          }).join('') + '</div>' +
          '<label class="neo-logs-search"><span>⌕</span><input id="neo-logs-query" type="search" value="' + esc(logsState.query) +
          '" placeholder="' + esc(t('searchLogs')) + '" aria-label="' + esc(t('searchLogs')) + '"><kbd>/</kbd></label>' +
          '<label class="neo-logs-wrap"><span>' + esc(t('wrap')) + '</span><input id="neo-logs-wrap" type="checkbox"' +
          (logsState.wrap ? ' checked' : '') + '><i></i></label>' +
          '<label class="neo-logs-level"><span>' + esc(t('level')) + '</span><select id="neo-logs-level">' +
          '<option value="all">' + esc(t('allLevels')) + '</option>' +
          '<option value="info">INFO</option><option value="warn">WARN</option><option value="error">ERROR</option>' +
          '</select></label></div>' +
          '<div class="neo-logs-meta"><span class="neo-logs-live"><i></i>' +
          esc(logsPreview() ? t('sampleView') : (logsState.paused ? t('pausedView') : t('liveView'))) + '</span>' +
          '<span>' + esc(t('showingLogs')) + ' ' + shown.length + ' ' + esc(t('of')) + ' ' + (rows ? rows.length : 0) + ' ' + esc(t('logLines')) + '</span>' +
          '<span class="neo-logs-times">' + esc(t('logTimes')) + '</span>' +
          '<span class="neo-logs-legend"><i class="info"></i>INFO <i class="warn"></i>WARN <i class="error"></i>ERROR</span></div>' +
          '<div class="neo-logs-rows' + (logsState.wrap ? ' wrap' : ' nowrap') + '" dir="ltr">' +
          (!rows ? '<div class="neo-logs-empty">' + esc(t('waitingLog')) + '</div>' :
            (!shown.length ? '<div class="neo-logs-empty">' + esc(t('noLogMatches')) + '</div>' :
              shown.map(function (row) {
                return '<div class="neo-log-row level-' + row.level + '" data-neo-log-row="' + row.level + '">' +
                  '<time>' + esc(row.time) + '</time><span class="neo-log-level">' + row.level.toUpperCase() + '</span>' +
                  '<span class="neo-log-source">[' + esc(row.source) + ']</span><code>' + esc(row.message) + '</code></div>';
              }).join(''))) + '</div>' +
          '<div class="neo-logs-foot"><span>' + esc(t('showingLogs')) + ' ' + shown.length + ' ' + esc(t('logLines')) + '</span>' +
          '<button type="button" class="btn neo-logs-clear" id="neo-logs-clear">' + esc(t('clearView')) + '</button>' +
          '<span class="neo-logs-keys">/ · P</span></div>');

        var level = $('#neo-logs-level', panel);
        if (level) level.value = logsState.level;
        $$('[data-neo-log-category]', panel).forEach(function (btn) {
          btn.addEventListener('click', function () {
            logsState.category = btn.getAttribute('data-neo-log-category'); buildLogs(true);
          });
        });
        var query = $('#neo-logs-query', panel);
        if (query) query.addEventListener('input', function () {
          logsState.query = query.value;
          var pos = query.selectionStart;
          buildLogs(true);
          var next = $('#neo-logs-query');
          if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (e) {} }
        });
        var wrap = $('#neo-logs-wrap', panel);
        if (wrap) wrap.addEventListener('change', function () { logsState.wrap = wrap.checked; buildLogs(true); });
        if (level) level.addEventListener('change', function () { logsState.level = level.value; buildLogs(true); });
        var pause = $('#neo-logs-pause', hero);
        if (pause) pause.addEventListener('click', function () { logsState.paused = !logsState.paused; buildLogs(true); });
        var download = $('#neo-logs-download', hero);
        if (download) download.addEventListener('click', function () { downloadLogs(shown); });
        var clear = $('#neo-logs-clear', panel);
        if (clear) clear.addEventListener('click', function () {
          logsState.category = 'all'; logsState.level = 'all'; logsState.query = ''; buildLogs(true);
        });

        if (original && !$('#neo-logs-original-label')) {
          var label = document.createElement('div');
          label.id = 'neo-logs-original-label'; label.className = 'neo-logs-original-label';
          label.textContent = t('originalLog');
          original.parentNode.insertBefore(label, original);
        }
      } catch (e) {
        /* Original LuCI log remains usable if enhancement fails. */
      } finally {
        logsBuilding = false;
        observeLogs();
      }
    }

    function observeLogs() {
      if (!isLogsPage() || !window.MutationObserver) return;
      var host = $('#maincontent');
      if (!host) return;
      if (!logsObserver) {
        logsObserver = new MutationObserver(function (mutations) {
          if (logsBuilding) return;
          var relevant = mutations.some(function (m) {
            return !(m.target && m.target.closest && m.target.closest('#neo-logs-hero, #neo-logs-panel, #neo-logs-original-label'));
          });
          if (!relevant) return;
          clearTimeout(logsTimer);
          logsTimer = setTimeout(function () { buildLogs(true); }, 60);
        });
      }
      logsObserver.observe(host, { childList: true, subtree: true });
    }

    function watchLogs() {
      if (!isLogsPage()) return;
      buildLogs(true);
      observeLogs();
      if (!logsPollTimer) {
        logsPollTimer = setInterval(function () {
          if (isLogsPage() && !logsState.paused) buildLogs(false);
        }, 2000);
      }
      if (!body.getAttribute('data-neo-logs-keys')) {
        body.setAttribute('data-neo-logs-keys', '1');
        document.addEventListener('keydown', function (ev) {
          if (!isLogsPage() || ev.ctrlKey || ev.metaKey || ev.altKey) return;
          var tag = document.activeElement && document.activeElement.tagName;
          if (ev.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
            ev.preventDefault(); var q = $('#neo-logs-query'); if (q) q.focus();
          } else if ((ev.key === 'p' || ev.key === 'P') && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
            logsState.paused = !logsState.paused; buildLogs(true);
          }
        });
      }
    }

    /* ---------------- 5b. Status > Overview dashboard ----------------
     * The dashboard is inserted above LuCI's original overview sections;
     * nothing original is removed or replaced. Preview pages opt in to
     * clearly-labelled sample data with data-neo-preview="sample". On a real
     * router only values reported by LuCI (DOM or read-only RPC) are shown;
     * unavailable values stay as an em dash instead of invented numbers. */
    var STATUS_SAMPLE = {
      sample: true,
      system: {
        device: 'Google Wifi Gale', model: 'Google Wifi (Gale)', firmware: 'OpenWrt 25.12.7',
        kernel: '6.12.122', architecture: 'ARMv7', target: 'ipq40xx/chromium', hostname: 'sample-router'
      },
      load: [0.21, 0.17, 0.12], cpuHistory: [12, 16, 14, 21, 18, 24, 19, 17, 22, 20, 18, 21],
      ram: { used: 187, available: 236, cached: 57, total: 480 },
      storage: { used: 29, total: 108, label: 'Overlay · sample' },
      uptime: 3 * 86400 + 7 * 3600 + 18 * 60 + 44,
      network: [
        { name: 'WAN', state: 'Connected', detail: 'Sample uplink', value: '1000 Mbps', sub: 'Full duplex' },
        { name: 'LAN', state: 'Connected', detail: 'br-lan', value: '1000 Mbps', sub: 'Full duplex' },
        { name: 'IPv6', state: 'Enabled', detail: 'Sample prefix', value: 'SLAAC / DHCPv6', sub: '' },
        { name: 'DNS', state: 'Sample resolver', detail: '9.9.9.9', value: 'Latency', sub: '11 ms' }
      ],
      wireless: [
        { ssid: 'Sample-Home', band: '2.4 GHz', channel: '11', clients: 4, state: 'ON', quality: 'Good' },
        { ssid: 'Sample-Home-5G', band: '5 GHz', channel: '44', clients: 9, state: 'ON', quality: 'Excellent' }
      ],
      traffic: {
        down: [18, 24, 31, 27, 35, 42, 38, 33, 39, 46, 41, 37.8],
        up: [6, 8, 11, 9, 13, 15, 12, 10, 14, 16, 13, 12.6], ymax: 60
      },
      leases: [
        { hostname: 'Sample-Laptop', ip: '192.168.1.121', lease: '19h 12m' },
        { hostname: 'Sample-Phone', ip: '192.168.1.122', lease: '14h 03m' },
        { hostname: 'Sample-TV', ip: '192.168.1.130', lease: '8h 47m' },
        { hostname: 'Sample-Tablet', ip: '192.168.1.141', lease: '5h 26m' }
      ]
    };
    var statusLive = null;
    var statusPolling = false;
    var statusTimer = 0;
    var statusIntervalSec = 10;
    var statusDomSignature = '';
    var statusTrafficPrev = null;
    var statusTrafficHistory = { down: [], up: [] };

    function isStatusOverview() {
      var raw = locationRaw();
      return /\/admin\/status(?:\/overview)?(?:$|[\/?#\s])/i.test(raw) ||
        /\/admin-status(?:-overview)?(?:$|[\s])/i.test(raw) ||
        body.getAttribute('data-neo-preview') === 'status-sample';
    }
    function statusPreviewSample() {
      return body.getAttribute('data-neo-preview') === 'sample' ||
        body.getAttribute('data-neo-preview') === 'status-sample';
    }
    function cleanText(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
    function num(v) { var n = Number(v); return isFinite(n) ? n : null; }
    function pct(used, total) {
      used = num(used); total = num(total);
      if (used == null || !total) return null;
      return Math.max(0, Math.min(100, used / total * 100));
    }
    function fmtMB(bytes) {
      var n = num(bytes);
      if (n == null) return '—';
      if (n > 1024 * 1024) n = n / 1024 / 1024;
      else if (n > 4096) n = n / 1024;
      return Math.round(n) + ' MB';
    }
    function mbValue(bytes) {
      var n = num(bytes);
      if (n == null) return null;
      if (n > 1024 * 1024) return n / 1024 / 1024;
      if (n > 4096) return n / 1024;
      return n;
    }
    function fmtLoad(v) {
      var n = num(v);
      if (n == null) return '—';
      if (n > 100) n = n / 65536;
      return n.toFixed(2);
    }
    function loadValue(v) {
      var n = num(v);
      if (n == null) return null;
      return n > 100 ? n / 65536 : n;
    }
    function menuHref(re, fallback) {
      var links = $$('#topmenu a, #tabmenu a');
      for (var i = 0; i < links.length; i++) {
        var href = links[i].getAttribute('href') || '';
        if (re.test(href)) return href;
      }
      return fallback || '#';
    }
    function statusIcon(kind) {
      var paths = {
        system: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
        cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3"/>',
        ram: '<rect x="3" y="7" width="18" height="9" rx="2"/><path d="M7 7v9M11 7v9M15 7v9M7 20v-4M12 20v-4M17 20v-4"/>',
        storage: '<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v14c0 1.7 3.1 3 7 3s7-1.3 7-3V5"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
        clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        network: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M6.5 6.5l3 3M17.5 6.5l-3 3M6.5 17.5l3-3M17.5 17.5l-3-3"/>',
        wifi: '<path d="M3.5 9.2a13 13 0 0 1 17 0"/><path d="M6.6 12.6a8.5 8.5 0 0 1 10.8 0"/><path d="M9.5 16a4.2 4.2 0 0 1 5 0"/><circle cx="12" cy="19" r="1.1"/>',
        memory: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
        traffic: '<path d="M3 17l5-6 4 3 6-8 3 4"/><path d="M3 21h18"/>',
        users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.5M18 15.5c1.8.7 3 2.2 3 4.5"/>'
      };
      return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[kind] || paths.system) + '</svg>';
    }
    function statusCardHead(kind, title, side) {
      return '<div class="neo-status-card-head"><span class="neo-status-icon neo-status-icon-' + kind + '">' + statusIcon(kind) + '</span>' +
        '<h3>' + esc(title) + '</h3>' + (side || '') + '</div>';
    }
    function progressBar(value, cls) {
      var p = value == null ? 0 : Math.max(0, Math.min(100, value));
      return '<div class="neo-status-progress ' + (cls || '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(p) + '">' +
        '<i style="width:' + p.toFixed(1) + '%"></i></div>';
    }
    function ringGauge(value, center, sub, reverse) {
      var p = value == null ? 0 : Math.max(0, Math.min(100, value));
      var c = 2 * Math.PI * 41, len = c * p / 100;
      var id = 'neo-ring-' + Math.random().toString(36).slice(2, 8);
      var stops = '<stop offset="0.000" stop-color="#ef4444"/><stop offset="0.167" stop-color="#f97316"/><stop offset="0.333" stop-color="#facc15"/><stop offset="0.500" stop-color="#22c55e"/><stop offset="0.667" stop-color="#06b6d4"/><stop offset="0.833" stop-color="#3b82f6"/><stop offset="1.000" stop-color="#a855f7"/>';
      return '<svg class="neo-ring-gauge" viewBox="0 0 92 92" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(p) + '">' +
        '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0">' + stops + '</linearGradient></defs>' +
        '<circle class="neo-ring-track" cx="46" cy="46" r="41"/>' +
        '<circle class="neo-ring-arc" cx="46" cy="46" r="41" stroke="url(#' + id + ')" style="stroke:url(#' + id + ') !important" stroke-dasharray="' + len.toFixed(1) + ' ' + c.toFixed(1) + '"/>' +
        '<text class="neo-ring-val" x="46" y="45" text-anchor="middle">' + esc(center) + '</text>' +
        '<text class="neo-ring-sub" x="46" y="61" text-anchor="middle">' + esc(sub || '') + '</text></svg>';
    }
    function sparkSvg(values, cls) {
      var arr = (values || []).filter(function (v) { return num(v) != null; });
      if (arr.length < 2) arr = [0, 0];
      var max = Math.max.apply(null, arr.concat([1])) * 1.15;
      var pts = arr.map(function (v, i) {
        return [4 + 212 * i / (arr.length - 1), 42 - 34 * Math.min(1, v / max)];
      });
      var d = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
      var area = d + ' L216 46 L4 46 Z';
      return '<svg class="neo-status-spark ' + (cls || '') + '" viewBox="0 0 220 48" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="neo-status-spark-area" d="' + area + '"/><path class="neo-status-spark-line" d="' + d + '"/></svg>';
    }
    function trafficSvg(traffic) {
      var down = traffic && traffic.down && traffic.down.length ? traffic.down : [0, 0];
      var up = traffic && traffic.up && traffic.up.length ? traffic.up : [0, 0];
      var W = 760, H = 190, L = 42, R = 14, T = 12, B = 26;
      var ymax = traffic && traffic.ymax ? traffic.ymax : niceYmax(Math.max.apply(null, down.concat(up).concat([10])) * 1.15);
      function pts(arr) {
        return arr.map(function (v, i) {
          return [L + (W - L - R) * i / Math.max(1, arr.length - 1), H - B - (H - T - B) * Math.min(1, (num(v) || 0) / ymax)];
        });
      }
      function curve(p) {
        var d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
        for (var i = 0; i < p.length - 1; i++) {
          var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
          d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
            (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
            p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
        }
        return d;
      }
      var pd = pts(down), pu = pts(up);
      var area = curve(pd) + ' L' + pd[pd.length - 1][0].toFixed(1) + ' ' + (H - B) + ' L' + pd[0][0].toFixed(1) + ' ' + (H - B) + ' Z';
      var grid = '', labels = '';
      [ymax, ymax / 2, 0].forEach(function (v, i) {
        var y = T + (H - T - B) * i / 2;
        grid += '<line class="neo-status-grid" x1="' + L + '" y1="' + y + '" x2="' + (W - R) + '" y2="' + y + '"/>';
        labels += '<text class="neo-status-axis" x="' + (L - 7) + '" y="' + (y + 3) + '" text-anchor="end">' + esc(v >= 1000 ? (v / 1000 + 'G') : Math.round(v)) + '</text>';
      });
      return '<svg class="neo-status-traffic-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('realtimeTraffic')) + '">' +
        '<defs><linearGradient id="neo-status-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="neo-status-stop-a"/><stop offset="1" class="neo-status-stop-b"/></linearGradient></defs>' +
        grid + labels + '<path class="neo-status-traffic-area" d="' + area + '"/>' +
        '<path class="neo-status-traffic-up" d="' + curve(pu) + '"/><path class="neo-status-traffic-down" d="' + curve(pd) + '"/>' +
        '<text class="neo-status-axis" x="' + L + '" y="' + (H - 6) + '">−60s</text>' +
        '<text class="neo-status-axis" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(t('now')) + '</text></svg>';
    }
    function donutSvg(ram) {
      var total = num(ram && ram.total) || 0;
      var used = num(ram && ram.used) || 0;
      var cached = num(ram && ram.cached) || 0;
      var avail = num(ram && ram.available);
      if (avail == null) avail = Math.max(0, total - used - cached);
      var p = pct(used, total);
      var c = 2 * Math.PI * 54;
      function seg(value, offset, cls) {
        var len = total ? c * Math.max(0, Math.min(1, value / total)) : 0;
        return '<circle class="neo-status-donut-seg ' + cls + '" cx="70" cy="70" r="54" stroke-dasharray="' + len.toFixed(1) + ' ' + c.toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '"/>';
      }
      var usedLen = total ? c * used / total : 0;
      var availLen = total ? c * avail / total : 0;
      return '<svg class="neo-status-donut" viewBox="0 0 140 140" role="img" aria-label="' + esc(t('memory') + ' ' + (p == null ? '—' : Math.round(p) + '%')) + '">' +
        '<circle class="neo-status-donut-track" cx="70" cy="70" r="54"/>' +
        seg(used, 0, 'is-used') + seg(avail, usedLen, 'is-available') + seg(cached, usedLen + availLen, 'is-cached') +
        '<text class="neo-status-donut-val" x="70" y="70" text-anchor="middle">' + esc(p == null ? '—' : Math.round(p) + '%') + '</text>' +
        '<text class="neo-status-donut-label" x="70" y="88" text-anchor="middle">' + esc(t('used')) + '</text></svg>';
    }

    function parseStatusDom() {
      var host = $('#maincontent');
      var data = { sample: false, system: {}, network: [], wireless: [], leases: [] };
      if (!host) return data;
      var rows = $$('tr', host).filter(function (tr) {
        return !tr.closest('#neo-status-dashboard') && !tr.closest('#neo-status-pagehead');
      });
      var map = {};
      rows.forEach(function (tr) {
        var cells = $$('th,td', tr).map(function (c) { return cleanText(c.textContent); }).filter(Boolean);
        if (cells.length >= 2 && cells[0].length < 60) map[cells[0].toLowerCase()] = cells.slice(1).join(' ');
      });
      function pick(names) {
        for (var i = 0; i < names.length; i++) {
          var keys = Object.keys(map);
          for (var j = 0; j < keys.length; j++) if (keys[j].indexOf(names[i]) !== -1) return map[keys[j]];
        }
        return '';
      }
      data.system.hostname = pick(['hostname']);
      data.system.model = pick(['model']);
      data.system.device = data.system.model;
      data.system.firmware = pick(['firmware version', 'firmware']);
      data.system.kernel = pick(['kernel version', 'kernel']);
      data.system.architecture = pick(['architecture']);
      data.system.target = pick(['target']);
      var uptimeText = pick(['uptime']);
      var loadText = pick(['load average', 'load']);
      if (loadText) {
        var loads = loadText.match(/\d+(?:\.\d+)?/g);
        if (loads) data.load = loads.slice(0, 3).map(Number);
      }
      if (uptimeText) data.uptimeText = uptimeText;
      var memText = pick(['total available', 'memory', 'ram']);
      var memNums = memText ? memText.match(/[\d.]+/g) : null;
      if (memNums && memNums.length >= 2) {
        data.ram = { used: Number(memNums[0]), total: Number(memNums[1]), available: Math.max(0, Number(memNums[1]) - Number(memNums[0])), cached: 0 };
      }
      var storageText = pick(['disk space', 'storage', 'overlay']);
      var storageNums = storageText ? storageText.match(/[\d.]+/g) : null;
      if (storageNums && storageNums.length >= 2) data.storage = { used: Number(storageNums[0]), total: Number(storageNums[1]), label: t('overlay') };
      /* DHCP lease rows in the original page: hostname, IPv4, MAC, lease. */
      rows.forEach(function (tr) {
        var cells = $$('td', tr).map(function (c) { return cleanText(c.textContent); });
        var joined = cells.join(' ');
        var ip = (joined.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/) || [''])[0];
        if (!ip || !/([0-9a-f]{2}:){5}[0-9a-f]{2}/i.test(joined)) return;
        var hostName = cells.filter(function (c) { return c && c !== ip && !/([0-9a-f]{2}:){5}/i.test(c); })[0] || '—';
        data.leases.push({ hostname: hostName, ip: ip, lease: cells[cells.length - 1] || '—' });
      });
      data.leases = data.leases.slice(0, 5);
      return data;
    }

    function mergeStatusData(base, live) {
      if (!live) return base;
      var out = base || { system: {}, network: [], wireless: [], leases: [] };
      out.sample = false;
      out.system = out.system || {};
      Object.keys(live.system || {}).forEach(function (k) { if (live.system[k]) out.system[k] = live.system[k]; });
      ['load', 'cpuHistory', 'ram', 'storage', 'uptime', 'uptimeText', 'traffic'].forEach(function (k) {
        if (live[k] != null) out[k] = live[k];
      });
      if (live.network && live.network.length) out.network = live.network;
      if (live.wireless && live.wireless.length) out.wireless = live.wireless;
      if (live.leases && live.leases.length) out.leases = live.leases;
      out.live = !!live.live;
      return out;
    }

    function renderStatusDashboard(data) {
      var dash = $('#neo-status-dashboard');
      if (!dash) return;
      data = data || { system: {}, network: [], wireless: [], leases: [] };
      var sys = data.system || {};
      var ram = data.ram || {};
      var storage = data.storage || {};
      var ramPct = pct(ram.used, ram.total);
      var storagePct = pct(storage.used, storage.total);
      var load = data.load || [];
      var load1 = loadValue(load[0]);
      var cpuPct = load1 == null ? null : Math.min(100, load1 * 100);
      var traffic = data.traffic || { down: [0, 0], up: [0, 0] };
      var downNow = traffic.down && traffic.down.length ? traffic.down[traffic.down.length - 1] : null;
      var upNow = traffic.up && traffic.up.length ? traffic.up[traffic.up.length - 1] : null;
      var sysRows = [
        [t('device'), sys.device || sys.model], [t('model'), sys.model], [t('firmware'), sys.firmware],
        [t('kernel'), sys.kernel], [t('architecture'), sys.architecture], [t('target'), sys.target],
        [t('hostname'), sys.hostname]
      ].filter(function (r) { return r[1]; });
      if (!sysRows.length) sysRows = [[t('systemInformation'), t('noData')]];
      var networkRows = (data.network || []).slice(0, 4);
      var wirelessRows = (data.wireless || []).slice(0, 3);
      var leases = (data.leases || []).slice(0, 5);
      var activeRadios = wirelessRows.filter(function (w) { return !/off|disabled|down/i.test(String(w.state || 'ON')); }).length;

      var html = '<div class="neo-status-grid">';
      html += '<article class="neo-status-card neo-status-system">' + statusCardHead('system', t('systemInformation')) +
        '<div class="neo-status-system-body"><dl class="neo-status-facts">' +
        sysRows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd class="neo-ltr">' + esc(r[1]) + '</dd></div>'; }).join('') +
        '</dl><div class="neo-status-router" aria-hidden="true"><img class="neo-status-router-puck neo-router-img" src="' + esc(neoRouterImg()) + '" alt="" width="360" height="301" decoding="async"><small>' + esc(sys.device || sys.model || 'OpenWrt') + '</small></div></div>' +
        '<div class="neo-status-chips"><span>NEO-vpn Theme</span><span class="is-ok">LuCI</span>' +
        (data.sample ? '<span class="is-sample">' + esc(t('sampleData')) + '</span>' : '<span class="is-ok">' + esc(t('liveData')) + '</span>') + '</div></article>';

      html += '<article class="neo-status-card neo-status-metric">' + statusCardHead('cpu', t('cpuLoad')) +
        '<div class="neo-metric-row">' + ringGauge(cpuPct, cpuPct == null ? '—' : Math.round(cpuPct) + '%', t('loadAverage')) +
        '<div class="neo-metric-side"><div class="neo-status-big neo-ltr">' + esc(load1 == null ? '—' : load1.toFixed(2)) + '</div><p>' + esc(t('loadAverage')) + ' · 1m</p></div></div>' +
        sparkSvg(data.cpuHistory || load.map(function (v) { return (loadValue(v) || 0) * 100; }), 'is-violet') + '</article>';

      html += '<article class="neo-status-card neo-status-metric">' + statusCardHead('ram', t('ramUsage')) +
        '<div class="neo-metric-row">' + ringGauge(ramPct, ramPct == null ? '—' : Math.round(ramPct) + '%', t('used'), true) +
        '<div class="neo-metric-side"><div class="neo-status-big neo-ltr">' + esc(ramPct == null ? '—' : Math.round(ramPct) + '%') + '</div>' +
        '<div class="neo-status-metric-sub neo-ltr">' + esc(ram.total ? fmtMB(ram.used) + ' / ' + fmtMB(ram.total) : '—') + '</div>' +
        '<p>' + esc(t('available')) + ' <span class="neo-ltr">' + esc(fmtMB(ram.available)) + '</span></p></div></div></article>';

      html += '<article class="neo-status-card neo-status-metric">' + statusCardHead('storage', t('storageUsage')) +
        '<div class="neo-metric-row">' + ringGauge(storagePct, storagePct == null ? '—' : Math.round(storagePct) + '%', t('used')) +
        '<div class="neo-metric-side"><div class="neo-status-big neo-ltr">' + esc(storagePct == null ? '—' : Math.round(storagePct) + '%') + '</div>' +
        '<div class="neo-status-metric-sub neo-ltr">' + esc(storage.total ? fmtMB(storage.used) + ' / ' + fmtMB(storage.total) : '—') + '</div>' +
        '<p class="neo-ltr">' + esc(storage.label || t('overlay')) + '</p></div></div></article>';

      html += '<article class="neo-status-card neo-status-uptime">' + statusCardHead('clock', t('uptimeLoad')) +
        '<div class="neo-status-kv"><span>' + esc(t('uptime')) + '</span><b class="neo-ltr">' + esc(data.uptimeText || (data.uptime != null ? formatUptime(data.uptime) : '—')) + '</b></div>' +
        '<div class="neo-status-loads"><span>' + esc(t('loadAverage')) + '</span><div>' +
        [0, 1, 2].map(function (i) { return '<b class="neo-ltr">' + esc(fmtLoad(load[i])) + '<small>' + ['1m', '5m', '15m'][i] + '</small></b>'; }).join('') +
        '</div></div>' + sparkSvg((data.cpuHistory || load.map(function (v) { return (loadValue(v) || 0) * 100; })), 'is-cyan') +
        '<a class="neo-status-reboot" href="' + esc(menuHref(/system\/reboot/i, '#')) + '">' + esc(t('rebootPage')) + ' →</a></article>';

      html += '<article class="neo-status-card neo-status-network">' + statusCardHead('network', t('networkStatus'),
        networkRows.length ? '<span class="neo-status-pill is-ok">' + esc(networkRows.length) + ' · ' + esc(t('connected')) + '</span>' : '') +
        '<div class="neo-status-rows">' +
        (networkRows.length ? networkRows.map(function (n) {
          return '<div class="neo-status-row"><span class="neo-status-row-badge">' + esc(String(n.name || '—').slice(0, 4)) + '</span>' +
            '<div class="neo-status-row-main"><b>' + esc(n.name || '—') + '</b><small><i></i>' + esc(n.state || '—') + (n.detail ? ' · ' + esc(n.detail) : '') + '</small></div>' +
            '<div class="neo-status-row-end"><b class="neo-ltr">' + esc(n.value || '—') + '</b><small class="neo-ltr">' + esc(n.sub || '') + '</small></div></div>';
        }).join('') : '<p class="neo-status-empty">' + esc(t('noData')) + '</p>') + '</div></article>';

      html += '<article class="neo-status-card neo-status-wireless">' + statusCardHead('wifi', t('wirelessStatus'),
        wirelessRows.length ? '<span class="neo-status-pill is-ok"><i></i>' + activeRadios + ' ' + esc(t('radiosActive')) + '</span>' : '') +
        '<div class="neo-status-wifi-list">' +
        (wirelessRows.length ? wirelessRows.map(function (w) {
          var off = /off|disabled|down/i.test(String(w.state || ''));
          return '<div class="neo-status-wifi' + (off ? ' is-off' : '') + '"><span class="neo-status-wifi-icon">' + statusIcon('wifi') + '</span>' +
            '<div class="neo-status-wifi-main"><small>SSID</small><b class="neo-ltr">' + esc(w.ssid || '—') + '</b> <span class="neo-status-pill ' + (off ? '' : 'is-ok') + '">' + esc(w.state || 'ON') + '</span>' +
            '<div><span class="neo-ltr">' + esc(w.band || '—') + '</span><span>' + esc(t('channel')) + ' <b class="neo-ltr">' + esc(w.channel || '—') + '</b></span>' +
            '<span>' + esc(t('clients')) + ' <b class="neo-ltr">' + esc(w.clients == null ? '—' : w.clients) + '</b></span></div></div>' +
            '<span class="neo-status-signal" aria-hidden="true"><i></i><i></i><i></i><i></i></span><small>' + esc(w.quality || '') + '</small></div>';
        }).join('') : '<p class="neo-status-empty">' + esc(t('noData')) + '</p>') + '</div>' +
        '<a class="neo-status-link" href="' + esc(menuHref(/network\/wireless/i, '#')) + '">' + esc(t('manageWireless')) + ' →</a></article>';

      html += '<article class="neo-status-card neo-status-memory">' + statusCardHead('memory', t('memory'), '<span class="neo-status-card-note">' + esc(t('overview')) + '</span>') +
        '<div class="neo-status-memory-body">' + donutSvg(ram) + '<ul class="neo-status-legend">' +
        '<li><i class="is-used"></i><span>' + esc(t('used')) + '</span><b class="neo-ltr">' + esc(fmtMB(ram.used)) + '</b></li>' +
        '<li><i class="is-available"></i><span>' + esc(t('available')) + '</span><b class="neo-ltr">' + esc(fmtMB(ram.available)) + '</b></li>' +
        '<li><i class="is-cached"></i><span>' + esc(t('cached')) + '</span><b class="neo-ltr">' + esc(fmtMB(ram.cached)) + '</b></li></ul></div>' +
        progressBar(ramPct, 'is-memory') + '</article>';

      html += '<article class="neo-status-card neo-status-traffic">' +
        '<div class="neo-status-card-head"><span class="neo-status-icon neo-status-icon-traffic">' + statusIcon('traffic') + '</span>' +
        '<div class="neo-status-title-stack"><h3>' + esc(t('realtimeTraffic')) + '</h3><small>' + esc(t('throughput5')) + '</small></div>' +
        '<div class="neo-status-traffic-now"><span><i class="is-down"></i>' + esc(t('download')) + '<b class="neo-ltr">' + esc(downNow == null ? '—' : Number(downNow).toFixed(1) + ' Mb/s') + '</b></span>' +
        '<span><i class="is-up"></i>' + esc(t('upload')) + '<b class="neo-ltr">' + esc(upNow == null ? '—' : Number(upNow).toFixed(1) + ' Mb/s') + '</b></span></div></div>' +
        trafficSvg(traffic) + '</article>';

      html += '<article class="neo-status-card neo-status-dhcp">' + statusCardHead('users', t('dhcpLeases'),
        '<a class="neo-status-link" href="' + esc(menuHref(/network\/dhcp/i, '#')) + '">' + esc(t('viewAll')) + ' →</a>') +
        '<p class="neo-status-dhcp-sub">' + esc(t('activeClients')) + ' <b class="neo-ltr">' + leases.length + '</b></p>' +
        '<div class="neo-status-table-wrap"><table class="neo-status-table"><thead><tr><th>' + esc(t('hostname')) + '</th><th>' + esc(t('ipAddress')) + '</th><th>' + esc(t('leaseTime')) + '</th></tr></thead><tbody>' +
        (leases.length ? leases.map(function (l) {
          return '<tr><td class="neo-ltr">' + esc(l.hostname || '—') + '</td><td class="neo-ltr">' + esc(l.ip || '—') + '</td><td class="neo-ltr">' + esc(l.lease || '—') + '</td></tr>';
        }).join('') : '<tr><td colspan="3">' + esc(t('noData')) + '</td></tr>') +
        '</tbody></table></div></article>';

      html += '</div><p class="neo-status-original-note">' + esc(t('originalLuci')) + '</p>';
      morphHtml(dash, html);
      dash.setAttribute('data-neo-sample', data.sample ? 'true' : 'false');
      var badge = $('#neo-status-data-badge');
      if (badge) {
        badge.textContent = data.sample ? t('sampleData') : t('liveData');
        badge.className = 'neo-sample-badge' + (data.sample ? '' : ' neo-live-badge');
      }
      var updated = $('#neo-status-updated');
      if (updated) {
        try {
          updated.textContent = t('lastUpdated') + ' ' + new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-GB', {
            timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
          }).format(new Date());
        } catch (e) { updated.textContent = t('lastUpdated'); }
      }
    }

    function buildStatus(forceHead) {
      var dash = $('#neo-status-dashboard');
      var head = $('#neo-status-pagehead');
      if (!isStatusOverview()) {
        if (dash) dash.remove();
        if (head) head.remove();
        body.classList.remove('neo-status-overview-page');
        return;
      }
      body.classList.add('neo-status-overview-page');
      var host = $('#maincontent') || body;
      if (!head || forceHead) {
        if (!head) {
          head = document.createElement('section');
          head.id = 'neo-status-pagehead';
          host.insertBefore(head, host.firstChild);
        }
        head.className = 'neo-status-pagehead';
        head.innerHTML =
          '<div><div class="neo-crumbs"><span>' + esc(t('status')) + '</span><i aria-hidden="true">›</i><strong>' + esc(t('overview')) + '</strong></div>' +
          '<p class="neo-iface-sub">' + esc(t('statusSub')) + '</p></div>' +
          '<div class="neo-status-head-tools"><span id="neo-status-data-badge" class="neo-sample-badge">' + esc(t('sampleData')) + '</span>' +
          '<button type="button" class="neo-status-refresh" id="neo-status-refresh">↻ ' + esc(t('refresh')) + '</button>' +
          '<select class="neo-status-interval" id="neo-status-interval" aria-label="' + esc(t('refresh')) + '">' +
          [5, 10, 30].map(function (s) { return '<option value="' + s + '"' + (statusIntervalSec === s ? ' selected' : '') + '>' + s + 's</option>'; }).join('') +
          '<option value="0"' + (statusIntervalSec === 0 ? ' selected' : '') + '>Off</option></select>' +
          '<small id="neo-status-updated"></small></div>';
        var refresh = $('#neo-status-refresh', head);
        if (refresh) refresh.addEventListener('click', function () {
          if (statusPreviewSample()) buildStatus();
          else if (statusPolling) pollStatusNow();
          else location.reload();
        });
        var interval = $('#neo-status-interval', head);
        if (interval) interval.addEventListener('change', function () {
          statusIntervalSec = Number(interval.value) || 0;
          scheduleStatusPolling();
        });
      }
      if (!dash) {
        dash = document.createElement('section');
        dash.id = 'neo-status-dashboard';
        dash.className = 'neo-status-dashboard';
        var tabmenu = $('#tabmenu');
        if (tabmenu && tabmenu.parentNode === host) host.insertBefore(dash, tabmenu.nextSibling);
        else host.insertBefore(dash, head.nextSibling);
      }
      if (statusPreviewSample()) {
        renderStatusDashboard(STATUS_SAMPLE);
        return;
      }
      var domData = parseStatusDom();
      statusDomSignature = JSON.stringify(domData);
      renderStatusDashboard(mergeStatusData(domData, statusLive));
      startStatusPolling();
      watchStatusDom();
    }

    var statusDomWatching = false;
    function watchStatusDom() {
      if (statusDomWatching || !window.MutationObserver) return;
      var host = $('#maincontent');
      if (!host) return;
      statusDomWatching = true;
      var timer = 0;
      new MutationObserver(function (mutations) {
        var relevant = mutations.some(function (m) {
          var el = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
          return el && !el.closest('#neo-status-dashboard') && !el.closest('#neo-status-pagehead');
        });
        if (!relevant || !isStatusOverview() || statusPreviewSample()) return;
        clearTimeout(timer);
        timer = setTimeout(function () {
          var domData = parseStatusDom();
          var sig = JSON.stringify(domData);
          if (sig !== statusDomSignature) {
            statusDomSignature = sig;
            renderStatusDashboard(mergeStatusData(domData, statusLive));
          }
        }, 250);
      }).observe(host, { childList: true, subtree: true, characterData: true });
    }

    var pollStatusNow = function () {};
    function scheduleStatusPolling() {
      if (statusTimer) { clearInterval(statusTimer); statusTimer = 0; }
      if (statusIntervalSec > 0 && statusPolling) statusTimer = setInterval(pollStatusNow, statusIntervalSec * 1000);
    }
    function startStatusPolling() {
      if (statusPolling || statusPreviewSample() || !window.L || typeof L.require !== 'function') return;
      statusPolling = true;
      L.require('rpc').then(function (rpc) {
        function declare(object, method) {
          try { return rpc.declare({ object: object, method: method, expect: { '': {} } }); }
          catch (e) { return function () { return Promise.reject(e); }; }
        }
        var calls = {
          board: declare('system', 'board'),
          info: declare('system', 'info'),
          interfaces: declare('network.interface', 'dump'),
          devices: declare('network.device', 'status'),
          leases: declare('luci-rpc', 'getDHCPLeases'),
          wireless: declare('luci-rpc', 'getWirelessDevices')
        };
        function settled(promise) {
          return Promise.resolve(promise).then(function (v) { return v; }, function () { return null; });
        }
        pollStatusNow = function () {
          if (!isStatusOverview()) return;
          Promise.all([
            settled(calls.board()), settled(calls.info()), settled(calls.interfaces()),
            settled(calls.devices()), settled(calls.leases()), settled(calls.wireless())
          ]).then(function (res) {
            var board = res[0] || {}, info = res[1] || {}, dump = res[2] || {}, devices = res[3] || {};
            var leaseData = res[4], wirelessData = res[5];
            var live = { live: !!(res[0] || res[1]), system: {}, network: [], wireless: [], leases: [] };
            var release = board.release || {};
            live.system.device = board.model || board.board_name || '';
            live.system.model = board.model || '';
            live.system.hostname = board.hostname || '';
            live.system.firmware = release.distribution || release.version ? ((release.distribution || 'OpenWrt') + ' ' + (release.version || '')).trim() : '';
            live.system.kernel = board.kernel || '';
            live.system.architecture = board.system || '';
            live.system.target = board.target || board.board_name || '';
            if (Array.isArray(info.load)) live.load = info.load;
            if (info.uptime != null) live.uptime = info.uptime;
            var mem = info.memory || {};
            if (mem.total) {
              var total = mbValue(mem.total), free = mbValue(mem.free) || 0;
              var buffered = mbValue(mem.buffered) || 0, cached = mbValue(mem.cached) || 0;
              var available = mem.available != null ? mbValue(mem.available) : free + buffered + cached;
              live.ram = { total: total, available: available, cached: cached, used: Math.max(0, total - available) };
            }
            var rootFs = info.root || info.storage || {};
            if (rootFs.total) {
              live.storage = {
                total: mbValue(rootFs.total),
                used: mbValue(rootFs.used != null ? rootFs.used : (rootFs.total - (rootFs.free || 0))),
                label: t('overlay')
              };
            }
            var ifaces = Array.isArray(dump.interface) ? dump.interface : [];
            function findIface(names) {
              for (var i = 0; i < ifaces.length; i++) if (names.indexOf(ifaces[i].interface) !== -1) return ifaces[i];
              return null;
            }
            [['WAN', findIface(['wan'])], ['LAN', findIface(['lan'])], ['IPv6', findIface(['wan6'])]].forEach(function (pair) {
              var it = pair[1];
              if (!it) return;
              var dev = devices[it.l3_device || it.device] || {};
              var addr = (it['ipv4-address'] || it['ipv6-address'] || [])[0] || {};
              live.network.push({
                name: pair[0], state: it.up ? t('connected') : t('disconnected'),
                detail: it.proto || it.device || '', value: dev.speed ? dev.speed + ' Mbps' : (addr.address || '—'),
                sub: dev.speed ? 'Full duplex' : ''
              });
              if (pair[0] === 'WAN' && it['dns-server'] && it['dns-server'].length) {
                live.network.push({ name: 'DNS', state: t('connected'), detail: it['dns-server'][0], value: 'DNS', sub: '' });
              }
            });
            var wan = findIface(['wan']);
            if (wan) {
              var wanDev = devices[wan.l3_device || wan.device] || {};
              var stats = wanDev.statistics || {};
              var rx = num(stats.rx_bytes), tx = num(stats.tx_bytes), now = Date.now();
              if (rx != null && tx != null) {
                if (statusTrafficPrev && now > statusTrafficPrev.time) {
                  var dt = (now - statusTrafficPrev.time) / 1000;
                  statusTrafficHistory.down.push(Math.max(0, (rx - statusTrafficPrev.rx) * 8 / dt / 1000000));
                  statusTrafficHistory.up.push(Math.max(0, (tx - statusTrafficPrev.tx) * 8 / dt / 1000000));
                  while (statusTrafficHistory.down.length > 31) { statusTrafficHistory.down.shift(); statusTrafficHistory.up.shift(); }
                }
                statusTrafficPrev = { time: now, rx: rx, tx: tx };
                var down = statusTrafficHistory.down.length ? statusTrafficHistory.down.slice() : [0, 0];
                var up = statusTrafficHistory.up.length ? statusTrafficHistory.up.slice() : [0, 0];
                if (down.length === 1) { down.unshift(down[0]); up.unshift(up[0]); }
                live.traffic = { down: down, up: up, ymax: niceYmax(Math.max.apply(null, down.concat(up).concat([10])) * 1.15) };
              }
            }
            var leaseList = Array.isArray(leaseData) ? leaseData : (leaseData && (leaseData.leases || leaseData.dhcp_leases)) || [];
            if (Array.isArray(leaseList)) {
              live.leases = leaseList.slice(0, 5).map(function (l) {
                return {
                  hostname: l.hostname || l.host || '—', ip: l.ipaddr || l.ip || '—',
                  lease: l.expires != null ? formatUptime(l.expires) : (l.leasetime || '—')
                };
              });
            }
            function collectWireless(obj, depth) {
              if (!obj || depth > 5 || live.wireless.length >= 3) return;
              if (Array.isArray(obj)) { obj.forEach(function (v) { collectWireless(v, depth + 1); }); return; }
              if (typeof obj !== 'object') return;
              if (obj.ssid || obj.essid) {
                var freq = num(obj.frequency || obj.freq);
                live.wireless.push({
                  ssid: obj.ssid || obj.essid,
                  band: obj.band || (freq ? (freq > 4000 ? '5 GHz' : '2.4 GHz') : '—'),
                  channel: obj.channel || '—',
                  clients: Array.isArray(obj.clients) ? obj.clients.length : (obj.clients != null ? obj.clients : null),
                  state: obj.disabled || obj.up === false ? 'OFF' : 'ON',
                  quality: obj.quality != null ? obj.quality + '%' : ''
                });
                return;
              }
              Object.keys(obj).forEach(function (k) { collectWireless(obj[k], depth + 1); });
            }
            collectWireless(wirelessData, 0);
            statusLive = live;
            if (isStatusOverview() && !statusPreviewSample()) {
              renderStatusDashboard(mergeStatusData(parseStatusDom(), statusLive));
            }
          }).catch(function () { /* Original LuCI sections remain available. */ });
        };
        pollStatusNow();
        scheduleStatusPolling();
      }).catch(function () { statusPolling = false; });
    }

    /* ---------------- 7. dropdown keyboard / outside click ---------------- */
    var menu = document.getElementById('topmenu');
    if (menu) {
      document.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Escape') return;
        var cur = document.activeElement;
        if (cur && menu.contains(cur) && cur.blur) cur.blur();
        menu.classList.remove('neo-open');
      });
      document.addEventListener('click', function (ev) {
        if (menu.contains(ev.target)) return;
        var cur = document.activeElement;
        if (cur && menu.contains(cur) && cur.blur) cur.blur();
      }, true);
    }

    /* ---------------- wire up ---------------- */
    var langBtn = $('#neo-lang');
    if (langBtn) langBtn.addEventListener('click', function () {
      lang = lang === 'fa' ? 'en' : 'fa';
      storeSet(K_LANG, lang);
      applyLang();
      tickClock();
    });
    var fontSel = $('#neo-font');
    if (fontSel) fontSel.addEventListener('change', function () {
      font = ['compact', 'normal', 'large'].indexOf(fontSel.value) !== -1 ? fontSel.value : 'normal';
      storeSet(K_FONT, font);
      applyFont();
    });

    window.addEventListener('hashchange', function () { detectSection(); [buildInterfaces,function(){buildStatus(true);},function(){buildSoftware(true);},function(){buildSystem(true);},function(){buildServices(true);},function(){buildLogs(true);}].forEach(safeBuild); });
    window.addEventListener('resize', function () {
      if ($('#neo-iface-dashboard')) {
        clearTimeout(window.__neoDashT);
        window.__neoDashT = setTimeout(function () { buildInterfaces(); buildStatus(); }, 150);
      }
    });
    if (window.matchMedia) {
      var mqL = window.matchMedia('(prefers-color-scheme: light)');
      if (mqL.addEventListener) mqL.addEventListener('change', function () {
        /* v16: JSON mode is dark; OS preference must not flip it. */
      });
    }

    detectSection();
    applyTheme();
    applyFont();
    applyLang();
    tickClock();
    setInterval(tickClock, 15000);
      markEntered();
    watchPackages();
    watchSystem();
    watchServices();
    watchLogs();
    var pkgTries = 0;
    (function retryPkg() {
      if ($('#packages') || isSoftwarePage()) { watchPackages(); if ($('#packages')) return; }
      if (pkgTries++ < 40) setTimeout(retryPkg, 300);
    })();
    var logsTries = 0;
    (function retryLogs() {
      if (isLogsPage()) { watchLogs(); if ($('#neo-logs-panel')) return; }
      if (logsTries++ < 40) setTimeout(retryLogs, 300);
    })();
    var systemTries = 0;
    (function retrySystem() {
      if (isSystemPage()) { watchSystem(); if ($('#neo-system-hero')) return; }
      if (systemTries++ < 40) setTimeout(retrySystem, 300);
    })();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchModal);
    else watchModal();

    window.NeoTheme = {
      get theme() { return theme; },
      get lang() { return lang; },
      get font() { return font; },
      get section() { return sectionKey; },
      rebuild: function () { detectSection(); applyTheme(); applyLang(); },
      reduceMotion: function () { return !!(reduce && reduce.matches); }
    };
  } catch (e) {}
})();

/* Visual v9 — real-router fixes from Hamed's videos.
 * LuCI populates #topmenu asynchronously and its order/logout item differ
 * from the offline preview, so normalize repeatedly and idempotently. */
(function () {
  'use strict';
  var ORDER = { status: 0, network: 1, system: 2, services: 3, software: 4, vpn: 5, firewall: 6, logs: 7 };
  function keyOf(a) {
    var h = (a.getAttribute('href') || '').toLowerCase();
    var t = (a.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (/logout/.test(h) || t === 'log out' || t === 'logout') return 'logout';
    if (/\/admin\/status\/(logs|syslog|kernel-log)/.test(h) || t === 'logs') return 'logs';
    if (/\/admin\/status/.test(h) || t === 'status') return 'status';
    if (/\/admin\/network/.test(h) || t === 'network') return 'network';
    if (/package-manager|\/admin\/system\/(package|opkg|software)/.test(h) || t === 'software') return 'software';
    if (/\/admin\/system/.test(h) || t === 'system') return 'system';
    if (/\/admin\/services/.test(h) || t === 'services') return 'services';
    if (/firewall/.test(h) || t === 'firewall') return 'firewall';
    if (/\/vpn/.test(h) || t === 'vpn') return 'vpn';
    return '';
  }
  function normalizeMenu() {
    var menu = document.getElementById('topmenu');
    if (!menu) return;
    var items = Array.prototype.slice.call(menu.children).filter(function (li) { return li.tagName === 'LI'; });
    items.forEach(function (li) {
      var a = li.querySelector(':scope > a') || li.querySelector('a');
      if (!a) return;
      var k = keyOf(a);
      if (k === 'logout') { li.classList.add('neo-dock-hidden'); li.setAttribute('aria-hidden', 'true'); return; }
      li.classList.remove('neo-dock-hidden'); li.removeAttribute('aria-hidden');
      if (k) li.setAttribute('data-neo-tab', k);
      /* Correct icons are keyed by data-neo-tab in CSS, never by position. */
      a.setAttribute('data-neo-tab-link', k || '');
    });
    var visible = items.filter(function (li) { return !li.classList.contains('neo-dock-hidden'); });
    var sorted = visible.slice().sort(function (x, y) {
      var kx = ORDER[x.getAttribute('data-neo-tab')] != null ? ORDER[x.getAttribute('data-neo-tab')] : 50;
      var ky = ORDER[y.getAttribute('data-neo-tab')] != null ? ORDER[y.getAttribute('data-neo-tab')] : 50;
      return kx - ky;
    });
    if (sorted.some(function (li, i) { return li !== visible[i]; })) {
      sorted.forEach(function (li) { menu.appendChild(li); });
    }
    if (menu.children.length) menu.style.display = 'flex';
  }
  function normalizeSoftwareTabs() {
    document.querySelectorAll('ul, .cbi-tabmenu').forEach(function (ul) {
      var text = (ul.textContent || '').toLowerCase();
      if (text.indexOf('available') !== -1 && text.indexOf('installed') !== -1 && text.indexOf('updates') !== -1) {
        ul.classList.add('neo-software-tabs');
        ul.querySelectorAll('li').forEach(function (li) {
          li.classList.add('neo-software-tab-item');
          var a = li.querySelector('a'); if (a) a.classList.add('neo-software-tab-link');
        });
      }
    });
    document.querySelectorAll('#packages .btn').forEach(function (b) {
      if (/upgrade/i.test(b.textContent || '')) b.classList.add('neo-upgrade-neutral');
    });
  }
  function normalizeModal() {
    document.querySelectorAll('.modal ul.deps, #modal_overlay ul.deps').forEach(function (ul) {
      ul.classList.add('neo-deps-scroll');
    });
  }
  var normalized = false;
  function run() {
    if (normalized) return;
    try { normalizeMenu(); } catch (e) {}
    try { normalizeSoftwareTabs(); } catch (e) {}
    try { normalizeModal(); } catch (e) {}
    var menu = document.getElementById('topmenu');
    if (menu && menu.children.length) normalized = true;
  }
  /* Visual v10: never observe the whole document and never repeatedly move
   * menu nodes. In v9 that churn could replace the click target while LuCI
   * was handling it. Retry only until LuCI has populated the menu once. */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  [100, 300, 700, 1500].forEach(function (ms) { setTimeout(run, ms); });

  /* Visual v11 — click-operated top menus.
   * Root cause on the real router: LuCI top-level parents carry a real
   * href (for example /admin/status/overview), not href="#". The v10
   * handler returned for every real href, so a click navigated/reloaded
   * instead of toggling the submenu; only hover/focus could reveal it.
   * A parent that owns a submenu is therefore a menu button: every click
   * toggles it, whatever its href. Submenu and Software links stay real
   * links and are never intercepted. */
  function submenuOf(li) {
    return li ? li.querySelector(':scope > ul, :scope > .dropdown-menu') : null;
  }
  /* Visual v12 — dropdown positioning.
   * Root cause of the right-edge clipping on the router: the header's
   * inline script wrote viewport coordinates into ul.style.left/top while
   * the v9+ CSS makes the dropdown position:absolute inside the tab's
   * <li>. The viewport centre was therefore added on top of the tab's own
   * offset, pushing every menu far right and off-screen. Position here in
   * <li>-relative space: clamp the desired centre inside the viewport,
   * then convert. Runs after .open is set so offsetWidth is real. */
  function positionSubmenu(li) {
    var ul = submenuOf(li);
    var a = li ? li.querySelector(':scope > a') : null;
    if (!ul || !a) return;
    var r = a.getBoundingClientRect();
    var lr = li.getBoundingClientRect();
    var w = ul.offsetWidth || 220;
    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 600;
    /* Visual v25: sidebar navigation (220px) — the blind menu flies
     * out from the sidebar edge (tab right + 8), top aligned with its
     * tab, clamped inside the viewport so edge tabs and Reboot stay
     * fully visible. Narrow screens: sidebar is a top strip, so the
     * menu opens under its tab. Matches header.ut placeSubmenu. */
    var desiredLeft, desiredTop;
    if (vw <= 880) {
      desiredLeft = Math.max(12, Math.min(r.left, vw - w - 12));
      desiredTop = r.bottom + 8;
    } else {
      desiredLeft = Math.max(12, Math.min(lr.right + 8, vw - w - 12));
      var mh = ul.offsetHeight || 0;
      desiredTop = Math.max(72, Math.min(r.top, Math.max(72, vh - mh - 12)));
    }
    ul.style.setProperty('left', (desiredLeft - lr.left).toFixed(1) + 'px', 'important');
    ul.style.setProperty('top', (desiredTop - lr.top).toFixed(1) + 'px', 'important');
    ul.style.bottom = 'auto';
    ul.style.maxHeight = Math.max(96, vh - desiredTop - 12) + 'px';
  }
  function setOpen(li, open) {
    var a = li ? li.querySelector(':scope > a') : null;
    if (li) li.classList.toggle('open', !!open);
    if (a) {
      a.setAttribute('aria-haspopup', 'true');
      a.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    if (open) positionSubmenu(li);
  }
  function closeMenus(except) {
    document.querySelectorAll('#topmenu > li.open').forEach(function (x) {
      if (x !== except) setOpen(x, false);
    });
  }
  function markParents() {
    document.querySelectorAll('#topmenu > li').forEach(function (li) {
      if (submenuOf(li)) setOpen(li, li.classList.contains('open'));
    });
  }
  /* LuCI fills the menu asynchronously; mark parents on the same bounded
   * retries as normalization, without observing the whole document. */
  [0, 100, 300, 700, 1500].forEach(function (ms) { setTimeout(markParents, ms); });

  /* Visual v18 — menu trigger is hover (neo-theme-design__2.json):
   * hovering a top tab opens its list after 90ms, leaving the tab and
   * list closes it after 240ms (moving tab -> list keeps it open).
   * Click still toggles (touch uses click), Escape and outside click
   * close (handlers below). Hover only on fine pointers. */
  var hoverFine = !(window.matchMedia) ||
    window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
    (navigator.maxTouchPoints || 0) === 0;
  var hoverOpenTimer = 0, hoverCloseTimer = 0;
  function hoverLi(ev) {
    return (ev.target && ev.target.closest)
      ? ev.target.closest('#topmenu > li') : null;
  }
  document.addEventListener('mouseover', function (ev) {
    if (!hoverFine) return;
    var li = hoverLi(ev);
    if (!li || !submenuOf(li)) return;
    if (hoverCloseTimer) { clearTimeout(hoverCloseTimer); hoverCloseTimer = 0; }
    if (li.classList.contains('open')) return;
    if (hoverOpenTimer) clearTimeout(hoverOpenTimer);
    hoverOpenTimer = setTimeout(function () {
      hoverOpenTimer = 0;
      closeMenus(li);
      setOpen(li, true);
    }, 90);
  });
  document.addEventListener('mouseout', function (ev) {
    if (!hoverFine) return;
    var li = hoverLi(ev);
    if (!li || !submenuOf(li)) return;
    if (ev.relatedTarget && li.contains(ev.relatedTarget)) return;
    if (hoverOpenTimer) { clearTimeout(hoverOpenTimer); hoverOpenTimer = 0; }
    if (hoverCloseTimer) clearTimeout(hoverCloseTimer);
    hoverCloseTimer = setTimeout(function () {
      hoverCloseTimer = 0;
      setOpen(li, false);
    }, 240);
  });

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('#topmenu > li > a') : null;
    if (a) {
      var li = a.parentElement;
      if (submenuOf(li)) {
        ev.preventDefault();
        var wasOpen = li.classList.contains('open');
        closeMenus(li);
        setOpen(li, !wasOpen);
        return;
      }
    }
    /* Outside click (including submenu links, which then navigate
     * normally) closes any open menu. */
    closeMenus(null);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var open = document.querySelector('#topmenu > li.open');
    if (!open) return;
    closeMenus(null);
    var a = open.querySelector(':scope > a');
    if (a && a.focus) a.focus();
  });
  /* Visual v27: an open sidebar menu must close when the mouse leaves
   * it, however it was opened (hover or click). Track the pointer:
   * outside the open <li> (tab + flyout) for 240ms closes it; moving
   * tab -> flyout across the small gap cancels the timer. */
  var leaveTimer = 0;
  document.addEventListener('pointermove', function (ev) {
    var open = document.querySelector('#topmenu > li.open');
    if (!open) { if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = 0; } return; }
    if (ev.target && open.contains(ev.target)) {
      if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = 0; }
      return;
    }
    if (!leaveTimer) {
      leaveTimer = setTimeout(function () {
        leaveTimer = 0;
        closeMenus(null);
      }, 240);
    }
  }, true);
  document.addEventListener('mouseleave', function () { closeMenus(null); });

  /* Keep an open menu glued under its tab while scrolling/resizing. */
  function repositionOpenMenu() {
    var open = document.querySelector('#topmenu > li.open');
    if (open) positionSubmenu(open);
  }
  window.addEventListener('resize', repositionOpenMenu);
  window.addEventListener('scroll', repositionOpenMenu, true);
})();

/* Visual v18 — motion from neo-theme-design__2.json.
 * Card stagger-rise: --i index per card, delay = i * 60ms (CSS).
 * Page scale 380ms, click shine, hover glow and spinner ring are CSS.
 * Appearance only; no LuCI handler, menu or form is touched here. */
(function () {
  function stagger() {
    try {
      var cards = document.querySelectorAll(
        '.neo-status-grid > .neo-status-card, .neo-iface-grid > .neo-iface-card, ' +
        '#maincontent > .cbi-section, .neo-system-grid > *, .neo-services-grid > *');
      cards.forEach(function (el, i) { el.style.setProperty('--i', String(i)); });
    } catch (e) {}
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', stagger);
  else stagger();
  [300, 900].forEach(function (ms) { setTimeout(stagger, ms); });
})();

/* Visual v19 — exact «بنفش شیشه‌ای» template details:
 * dim Persian equivalent beside each submenu item, and the page
 * title row with Live data badge + Refresh, as in the editor
 * preview. Appearance only; links/handlers/forms untouched. */
(function () {
  function decorateMenus() {
    /* Visual v27: menu labels stay English only; remove any Persian
     * equivalent spans added by earlier versions. */
    try {
      document.querySelectorAll('#topmenu .neo-menu-fa').forEach(function (s) { s.remove(); });
    } catch (e) {}
  }
  function pageHead() {
    try {
      var main = document.getElementById('maincontent');
      if (!main) return;
      var active = document.querySelector('#tabmenu li.active > a, #topmenu > li.active > a');
      var title = active ? (active.textContent || '').trim() : '';
      if (!title) return;
      var existing = main.querySelector('.neo-page-head h2');
      if (existing) { existing.textContent = title; return; }
      var head = document.createElement('div');
      head.className = 'neo-page-head';
      var h = document.createElement('h2');
      h.textContent = title;
      var badge = document.createElement('span');
      badge.className = 'neo-live-badge';
      badge.innerHTML = '<i aria-hidden="true"></i>Live data';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn neo-refresh-btn';
      btn.textContent = 'Refresh';
      btn.addEventListener('click', function () { window.location.reload(); });
      head.appendChild(h); head.appendChild(badge); head.appendChild(btn);
      var tab = document.getElementById('tabmenu');
      if (tab && tab.parentElement === main) tab.after(head);
      else main.insertBefore(head, main.firstChild);
    } catch (e) {}
  }
  function run() { decorateMenus(); pageHead(); }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', run);
  else run();
  [300, 900, 1800].forEach(function (ms) { setTimeout(run, ms); });
})();

/* Visual v29: tag every button with its design-file-7 role
   (data-neo-btn) so per-button styles apply. Appearance only. */
(function () {
  'use strict';
  var RULES = [
    [/save\s*&\s*apply|apply unchecked/, 'saveApply'],
    [/^save$/, 'save'],
    [/cancel|dismiss|close/, 'cancel'],
    [/reset|revert/, 'reset'],
    [/delete|remove/, 'delete'],
    [/^edit$/, 'edit'],
    [/^add\b|add /, 'add'],
    [/^enable$/, 'enable'],
    [/^disable$/, 'disable'],
    [/restart|reboot/, 'restart'],
    [/scan/, 'scan'],
    [/install|upgrade/, 'install'],
    [/log\s*out/, 'logout'],
    [/refresh/, 'refresh']
  ];
  function tag() {
    try {
      document.querySelectorAll('button, .btn, input[type="submit"], input[type="button"], a.neo-logout, .cbi-dropdown').forEach(function (el) {
        if (el.getAttribute('data-neo-btn')) return;
        var label = ((el.value || el.textContent || '') + '').trim().toLowerCase().replace(/\s+/g, ' ');
        var role = '';
        if (el.id === 'neo-lang') role = 'language';
        else if (el.classList.contains('neo-font')) role = 'font';
        else if (el.classList.contains('cbi-button-save')) role = 'save';
        else if (el.classList.contains('cbi-button-apply')) role = 'saveApply';
        else if (el.classList.contains('cbi-button-reset')) role = 'reset';
        else if (el.classList.contains('cbi-button-remove')) role = 'delete';
        else if (el.classList.contains('cbi-button-edit')) role = 'edit';
        else if (el.classList.contains('cbi-button-add')) role = 'add';
        else if (el.classList.contains('cbi-button-positive') || el.classList.contains('neo-btn-primary')) role = 'primary';
        else {
          for (var i = 0; i < RULES.length; i++) {
            if (RULES[i][0].test(label)) { role = RULES[i][1]; break; }
          }
        }
        if (role) el.setAttribute('data-neo-btn', role);
      });
      var font = document.getElementById('neo-font');
      if (font && !font.getAttribute('data-neo-btn')) font.setAttribute('data-neo-btn', 'font');
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tag);
  else tag();
  [300, 900, 1800].forEach(function (ms) { setTimeout(tag, ms); });
})();

