/* MangaAtlas Ads System — isolated banner slots + single-load social-bar scripts. */
(function () {
  'use strict';
  if (window.__mangaAtlasAdsSystemLoaded) return;
  window.__mangaAtlasAdsSystemLoaded = true;
  if (location.pathname.indexOf('/admin') === 0) return;

  var socialLoaded = Object.create(null);
  var cfgUrl = '/data/ads-config.json?v=' + Date.now();

  function loadPageScripts(scripts) {
    Array.prototype.forEach.call(scripts, function (old) {
      var src = old.getAttribute('src');
      var key = src ? 'src:' + new URL(src, location.href).href : 'inline:' + (old.textContent || '').trim();
      if (!key || key === 'inline:') return;
      if (socialLoaded[key] === 'loading' || socialLoaded[key] === 'loaded') return;
      socialLoaded[key] = 'loading';
      var script = document.createElement('script');
      Array.prototype.slice.call(old.attributes).forEach(function (a) {
        script.setAttribute(a.name, a.value);
      });
      if (!src) script.textContent = old.textContent || '';
      script.onload = function () { socialLoaded[key] = 'loaded'; };
      script.onerror = function () {
        delete socialLoaded[key];
        console.warn('[Ads] Page-level ad script failed; it will be retried:', src || '[inline script]');
        if (script.parentNode) script.parentNode.removeChild(script);
      };
      (document.head || document.documentElement).appendChild(script);
      if (!src) socialLoaded[key] = 'loaded';
    });
  }

  function makeBannerSlot(section) {
    var box = document.createElement('div');
    box.className = 'manga-atlas-ad-slot';
    box.dataset.maAdSection = String(section.id);
    box.style.cssText = 'width:100%;min-height:90px;margin:20px auto;padding:8px 0;display:flex;justify-content:center;align-items:center;clear:both;overflow:visible;position:relative;z-index:1;';
    var frame = document.createElement('iframe');
    frame.title = 'Advertisement';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.style.cssText = 'display:block;width:100%;max-width:100%;height:320px;border:0;overflow:hidden;background:transparent;';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    var safeCode = String(section.code || '');
    frame.srcdoc = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;padding:0;width:100%;min-height:90px;overflow:hidden;background:transparent}body{display:flex;justify-content:center;align-items:flex-start}</style></head><body>' + safeCode + '</body></html>';
    box.appendChild(frame);
    return box;
  }

  function root() {
    return document.querySelector('.reader') || document.querySelector('.pages') || document.querySelector('main') || document.querySelector('article') || document.body;
  }

  function placeBanner(section) {
    var id = String(section.id || '');
    if (!id || document.querySelector('[data-ma-ad-section="' + CSS.escape(id) + '"]')) return;
    var r = root();
    if (!r) return;
    var p = String(section.placement || 'start').toLowerCase();
    var box = makeBannerSlot(section);

    if (p === 'between') {
      var pages = document.querySelector('.pages') || document.querySelector('.reader');
      var imgs = pages ? Array.prototype.slice.call(pages.querySelectorAll('img.page')) : [];
      var n = parseInt(section.afterImage != null ? section.afterImage : section.between, 10);
      if (!Number.isFinite(n) || n < 1) n = 1;
      if (imgs.length) {
        imgs[Math.min(n, imgs.length) - 1].parentNode.insertBefore(box, imgs[Math.min(n, imgs.length) - 1].nextSibling);
        return;
      }
      var list = document.querySelector('.home-list');
      var links = list ? Array.prototype.slice.call(list.querySelectorAll(':scope > a')) : [];
      if (links.length) links[Math.min(n, links.length) - 1].parentNode.insertBefore(box, links[Math.min(n, links.length) - 1].nextSibling);
      return;
    }

    var reader = document.querySelector('.reader');
    if (reader && r === reader) {
      if (p === 'end') {
        var related = reader.querySelector('.related');
        if (related) reader.insertBefore(box, related);
        else reader.appendChild(box);
      } else {
        var copy = reader.querySelector('.chapter-copy');
        if (copy && copy.nextSibling) reader.insertBefore(box, copy.nextSibling);
        else if (copy) reader.appendChild(box);
        else reader.insertBefore(box, reader.firstChild);
      }
    } else if (p === 'end') {
      if (r.parentNode) r.parentNode.insertBefore(box, r.nextSibling);
      else r.appendChild(box);
    } else {
      if (r.parentNode) r.parentNode.insertBefore(box, r);
      else r.insertBefore(box, r.firstChild);
    }
  }

  function prepareSections(sections) {
    var parser = new DOMParser();
    return sections.map(function (section) {
      var doc = parser.parseFromString(String(section.code || ''), 'text/html');
      var scripts = Array.prototype.slice.call(doc.querySelectorAll('script'));
      var scriptOnly = scripts.length > 0 && Array.prototype.every.call(doc.body.childNodes, function (node) {
        return node.nodeType === 3 ? !node.textContent.trim() : node.nodeType === 1 && node.tagName === 'SCRIPT';
      });
      return {
        section: section,
        scripts: scripts,
        scriptOnly: scriptOnly
      };
    });
  }

  function install(prepared) {
    prepared.forEach(function (item) {
      try {
        if (item.scriptOnly) {
          loadPageScripts(item.scripts);
          return; // Script-only provider tags must run in the top-level page context.
        }
        placeBanner(item.section);
      } catch (e) {
        console.warn('[Ads] placement failed: ' + item.section.id, e);
      }
    });
  }

  function initPopunder(pop) {
    if (!pop || !pop.enabled || !String(pop.code || '').trim()) return;
    // Separate from existing ad placements; provider controls its own popup/user-gesture rules.
    var cohortKey = 'ma_popunder_cohort_v1';
    var lastKey = 'ma_popunder_last_v1';
    var cohort;
    try {
      cohort = localStorage.getItem(cohortKey);
      if (cohort !== 'eligible' && cohort !== 'skip') {
        cohort = Math.floor(Math.random() * 3) === 0 ? 'eligible' : 'skip';
        localStorage.setItem(cohortKey, cohort);
      }
      if (cohort !== 'eligible') return;
      var last = Number(localStorage.getItem(lastKey) || 0);
      if (Date.now() - last < 24 * 60 * 60 * 1000) return;
      localStorage.setItem(lastKey, String(Date.now()));
    } catch (e) {
      if (window.__maPopunderAttempted) return;
      window.__maPopunderAttempted = true;
      if (Math.floor(Math.random() * 3) !== 0) return;
    }
    var doc = new DOMParser().parseFromString(String(pop.code), 'text/html');
    var source = doc.querySelector('script[src]');
    var src = source && source.getAttribute('src');
    if (!src) return;
    try {
      var parsed = new URL(src, location.href);
      if (parsed.protocol !== 'https:' || parsed.hostname !== 'abscloud.org') return;
      src = parsed.href;
    } catch (e) { return; }
    var delay = Math.max(5, Math.min(60, Number(pop.delaySeconds) || 5));
    window.setTimeout(function () {
      if (document.visibilityState === 'hidden') return;
      if (document.querySelector('script[data-ma-popunder-loaded="1"]')) return;
      var script = document.createElement('script');
      script.async = true;
      script.setAttribute('data-cfasync', 'false');
      script.setAttribute('data-ma-popunder-loaded', '1');
      script.src = src;
      (document.head || document.documentElement).appendChild(script);
    }, delay * 1000);
  }

  fetch(cfgUrl, { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (cfg) {
      initPopunder(cfg && cfg.popunder);
      var sections = Array.isArray(cfg && cfg.sections) ? cfg.sections.filter(function (s) {
        return s && s.enabled && String(s.code || '').trim();
      }) : [];
      // Parse each configured section once; repeated DOM scans reuse this metadata.
      var prepared = prepareSections(sections);
      function run() { install(prepared); }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
      else run();
      var observerTimer = null;
      var observer = new MutationObserver(function () {
        if (observerTimer) clearTimeout(observerTimer);
        observerTimer = setTimeout(function () {
          observerTimer = null;
          run();
        }, 100);
      });
      observer.observe(document.body, { childList: true, subtree: true });
      var tries = 0;
      var timer = setInterval(function () {
        run();
        if (++tries >= 50) clearInterval(timer);
      }, 300);
    })
    .catch(function (error) { console.error('[Ads] config load failed', error); });
})();