(function() {
  var dataEl = document.getElementById('plugins-data');
  var appEl = document.getElementById('plugins-app');
  if (!dataEl || !appEl) return;

  var PLUGINS = [];
  try {
    PLUGINS = JSON.parse(dataEl.textContent || '[]');
  } catch (e) {
    return;
  }

  var ICONS = {
    linux: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M8 1c-1.8 0-3 1.4-3 3.4 0 .9.2 1.7.5 2.3-.9.9-1.8 2.2-1.9 3.8-.1 1 .3 1.9 1.1 2.4-.2.4-.2.9.2 1.2.4.3 1.1.3 1.8.1.4-.1.8-.3 1.3-.3s.9.2 1.3.3c.7.2 1.4.2 1.8-.1.4-.3.4-.8.2-1.2.8-.5 1.2-1.4 1.1-2.4-.1-1.6-1-2.9-1.9-3.8.3-.6.5-1.4.5-2.3C11 2.4 9.8 1 8 1zm-1 3.2a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zm2 0a.6.6 0 1 1 0 1.2.6.6 0 0 1 0-1.2zm-1 1.6c.7 0 1.3.3 1.3.6s-.6.6-1.3.6-1.3-.3-1.3-.6.6-.6 1.3-.6zm0 2.3c1.2 0 2.1 1.3 2.1 2.8 0 1.1-.7 1.8-2.1 1.8s-2.1-.7-2.1-1.8c0-1.5.9-2.8 2.1-2.8z"/></svg>',
    macos: '<svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M11.182.008C11.148-.03 9.923.023 8.857 1.18c-1.066 1.156-.902 2.482-.878 2.516s1.52.087 2.475-1.258.762-2.391.728-2.43m3.314 11.733c-.048-.096-2.325-1.234-2.113-3.422s1.675-2.789 1.698-2.854-.597-.79-1.254-1.157a3.7 3.7 0 0 0-1.563-.434c-.108-.003-.483-.095-1.254.116-.508.139-1.653.589-1.968.607-.316.018-1.256-.522-2.267-.665-.647-.125-1.333.131-1.824.328-.49.196-1.422.754-2.074 2.237-.652 1.482-.311 3.83-.067 4.56s.625 1.924 1.273 2.796c.576.984 1.34 1.667 1.659 1.899s1.219.386 1.843.067c.502-.308 1.408-.485 1.766-.472.357.013 1.061.154 1.782.539.571.197 1.111.115 1.652-.105.541-.221 1.324-1.059 2.238-2.758q.52-1.185.473-1.282"/></svg>',
    windows: '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M0 2.3 6.6 1.4v6.2H0V2.3zm7.4-1L16 0v7.6H7.4V1.3zM0 8.4h6.6v6.2L0 13.7V8.4zm7.4 0H16V16l-8.6-1.3V8.4z"/></svg>',
    download: '<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 1a.75.75 0 0 1 .75.75v7.19l2.47-2.47a.75.75 0 1 1 1.06 1.06l-3.75 3.75a.75.75 0 0 1-1.06 0L3.72 7.53a.75.75 0 1 1 1.06-1.06l2.47 2.47V1.75A.75.75 0 0 1 8 1zM2.25 13.5a.75.75 0 0 0 0 1.5h11.5a.75.75 0 0 0 0-1.5H2.25z"/></svg>'
  };

  var ALL_PLATFORMS = [
    {
      id: 'linux_x86_64',
      label: 'Linux x86_64',
      osGroup: 'GNU/Linux',
      icon: 'linux',
      installHtml: 'Download and extract <code>.zip</code> into <code>~/.local/lib/deadbeef/</code> <small class="text-muted">(you may need to create this folder yourself)</small>. In portable builds, unzip directly into the DeaDBeeF folder.'
    },
    {
      id: 'linux_arm64',
      label: 'Linux arm64',
      osGroup: 'GNU/Linux',
      icon: 'linux',
      installHtml: 'Download and extract <code>.zip</code> into <code>~/.local/lib/deadbeef/</code> <small class="text-muted">(you may need to create this folder yourself)</small>. In portable builds, unzip directly into the DeaDBeeF folder.'
    },
    {
      id: 'linux_i686',
      label: 'Linux i686',
      osGroup: 'GNU/Linux',
      icon: 'linux',
      installHtml: 'Download and extract <code>.zip</code> into <code>~/.local/lib/deadbeef/</code> <small class="text-muted">(you may need to create this folder yourself)</small>. In portable builds, unzip directly into the DeaDBeeF folder.'
    },
    {
      id: 'macos',
      label: 'macOS',
      osGroup: 'macOS',
      icon: 'macos',
      installHtml: 'Download and unpack <code>.zip</code>, then copy <code>*.dylib</code> files into <code>~/Library/Application Support/Deadbeef/Plugins</code>.'
    },
    {
      id: 'windows',
      label: 'Windows',
      osGroup: 'Windows',
      icon: 'windows',
      installHtml: 'Download and extract <code>.zip</code> into <code>%APPDATA%/deadbeef/</code> <small class="text-muted">(you may need to create this folder yourself)</small>. In portable builds, unzip directly into the DeaDBeeF folder.'
    }
  ];

  // Keep only platforms that have at least one plugin build available
  var PLATFORMS = ALL_PLATFORMS.filter(function(plat) {
    return PLUGINS.some(function(p) { return p.downloads && p.downloads[plat.id]; });
  });

  if (!PLATFORMS.length) {
    PLATFORMS = ALL_PLATFORMS.filter(function(p) { return p.id !== 'linux_i686'; });
  }

  function hasPlatform(id) {
    return PLATFORMS.some(function(p) { return p.id === id; });
  }

  function detectDefaultPlatform() {
    var hash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
    if (hash && hasPlatform(hash)) return hash;

    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = (navigator.platform || '').toLowerCase();

    if (plat.indexOf('mac') !== -1 || ua.indexOf('mac os') !== -1) {
      if (hasPlatform('macos')) return 'macos';
    }
    if (plat.indexOf('win') !== -1 || ua.indexOf('windows') !== -1) {
      if (hasPlatform('windows')) return 'windows';
    }
    if (plat.indexOf('aarch64') !== -1 || plat.indexOf('arm64') !== -1 ||
        ua.indexOf('aarch64') !== -1 || ua.indexOf('arm64') !== -1) {
      if (hasPlatform('linux_arm64')) return 'linux_arm64';
    }
    if (hasPlatform('linux_x86_64')) return 'linux_x86_64';
    return PLATFORMS[0].id;
  }

  var selectedPlatform = detectDefaultPlatform();
  var showUnavailable = false;
  var searchQuery = '';

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDescription(raw) {
    var text = String(raw || '').trim();
    var lines = text.split(/\r?\n/);
    if (text.length <= 360 && lines.length <= 6) {
      return '<div class="plugin-desc">' + escapeHtml(text) + '</div>';
    }
    var summary = lines[0];
    if (summary.length > 220) {
      summary = summary.slice(0, 220).replace(/\s+\S*$/, '') + '...';
    }
    return '<div class="plugin-desc">' + escapeHtml(summary) + '</div>' +
      '<details class="desc-more"><summary>Read full documentation</summary>' +
      '<div class="desc-more-body">' + escapeHtml(text) + '</div></details>';
  }

  function getPlatform(id) {
    for (var i = 0; i < PLATFORMS.length; i++) {
      if (PLATFORMS[i].id === id) return PLATFORMS[i];
    }
    return PLATFORMS[0];
  }

  function renderTabs() {
    var tabsEl = document.getElementById('platform-tabs');
    tabsEl.innerHTML = PLATFORMS.map(function(plat) {
      var count = PLUGINS.filter(function(p) {
        return p.downloads && p.downloads[plat.id];
      }).length;
      var active = plat.id === selectedPlatform ? ' active' : '';
      return '<button type="button" class="platform-tab' + active + '" data-id="' + plat.id + '">' +
        '<span class="platform-tab-icon">' + ICONS[plat.icon] + '</span>' +
        '<div>' +
          '<div class="platform-tab-title">' + escapeHtml(plat.label) + '</div>' +
          '<div class="platform-tab-sub">' + count + (count === 1 ? ' plugin' : ' plugins') + '</div>' +
        '</div>' +
      '</button>';
    }).join('');

    var current = getPlatform(selectedPlatform);
    document.getElementById('context-install').innerHTML =
      '<span class="context-install-badge">Install (' + escapeHtml(current.osGroup) + ')</span>' +
      '<div>' + current.installHtml + '</div>';
  }

  function renderList() {
    var current = getPlatform(selectedPlatform);
    var q = searchQuery.trim().toLowerCase();

    var matching = PLUGINS.filter(function(p) {
      if (q && p.name.toLowerCase().indexOf(q) === -1 && p.descr.toLowerCase().indexOf(q) === -1) {
        return false;
      }
      if (!showUnavailable && !(p.downloads && p.downloads[selectedPlatform])) {
        return false;
      }
      return true;
    });

    matching.sort(function(a, b) {
      var aHas = (a.downloads && a.downloads[selectedPlatform]) ? 0 : 1;
      var bHas = (b.downloads && b.downloads[selectedPlatform]) ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return a.name.localeCompare(b.name);
    });

    var availableCount = matching.filter(function(p) {
      return p.downloads && p.downloads[selectedPlatform];
    }).length;
    document.getElementById('list-count').textContent =
      availableCount + (availableCount === 1 ? ' plugin' : ' plugins') + ' available for ' + current.label;

    var html = matching.map(function(p) {
      var downloads = p.downloads || {};
      var primaryUrl = downloads[selectedPlatform];
      var others = PLATFORMS.filter(function(pl) {
        return pl.id !== selectedPlatform && downloads[pl.id];
      });

      var actionHtml = '';
      if (primaryUrl) {
        actionHtml += '<a class="primary-dl-btn" target="_blank" rel="noopener" href="' + escapeHtml(primaryUrl) + '">' +
          ICONS.download + '<span>Download (' + escapeHtml(current.label) + ')</span></a>';
      } else {
        actionHtml += '<div class="unavailable-pill">Not built for ' + escapeHtml(current.label) + '</div>';
      }

      if (others.length) {
        actionHtml += '<div class="other-builds"><span>Also:</span>' +
          others.map(function(o) {
            return '<a href="' + escapeHtml(downloads[o.id]) + '" title="Download for ' + escapeHtml(o.label) + '">' +
              escapeHtml(o.label) + '</a>';
          }).join('<span>&middot;</span>') + '</div>';
      }

      var titleHtml = p.website
        ? '<a class="plugin-name" href="' + escapeHtml(p.website) + '">' + escapeHtml(p.name) + '</a>'
        : '<span class="plugin-name">' + escapeHtml(p.name) + '</span>';

      var revHtml = p.revision
        ? '<span class="rev-chip" title="Revision">' + escapeHtml(p.revision) + '</span>'
        : '';

      return '<div class="plugin-row' + (primaryUrl ? '' : ' is-unavailable') + '">' +
        '<div class="plugin-info">' +
          '<div class="plugin-header">' + titleHtml + revHtml + '</div>' +
          formatDescription(p.descr) +
        '</div>' +
        '<div class="plugin-action">' + actionHtml + '</div>' +
      '</div>';
    }).join('');

    if (!html) {
      html = '<div class="plugin-empty">No plugins match your search.</div>';
    }
    document.getElementById('plugin-list').innerHTML = html;
  }

  document.getElementById('platform-tabs').addEventListener('click', function(e) {
    var btn = e.target.closest('.platform-tab');
    if (!btn) return;
    selectedPlatform = btn.getAttribute('data-id');
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + selectedPlatform);
    }
    renderTabs();
    renderList();
  });

  document.getElementById('show-unavailable').addEventListener('change', function(e) {
    showUnavailable = e.target.checked;
    renderList();
  });

  document.getElementById('plugin-search').addEventListener('input', function(e) {
    searchQuery = e.target.value;
    renderList();
  });

  appEl.style.display = '';
  renderTabs();
  renderList();
})();
