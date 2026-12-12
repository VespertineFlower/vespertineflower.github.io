// Replace only the reading area. The audio element stays mounted outside it.
(() => {
  const runtime = document.getElementById('blog-navigation');
  const root = new URL(runtime.dataset.siteRoot, location.href);
  const pageKey = (url) => url.pathname + url.search;
  let activePage = pageKey(location);
  let request;
  let scrollTimer;
  const loadedScripts = new Map();
  const status = document.getElementById('page-status');

  const saveScroll = () => history.replaceState({
    ...history.state, blogPage: activePage, blogScroll: [scrollX, scrollY],
  }, '');
  history.scrollRestoration = 'manual';
  saveScroll();
  addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(saveScroll, 100);
    const top = document.getElementById('top-link');
    top?.classList.toggle('hidden', scrollY <= innerHeight);
  }, { passive: true });

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('pref-theme', theme); } catch { /* Optional preference. */ }
  });

  const initPage = () => {
    document.querySelectorAll('main pre > code').forEach((code) => {
      const container = code.closest('.highlight') || code.parentElement;
      if (container.querySelector('.copy-code')) return;
      const button = document.createElement('button');
      button.className = 'copy-code';
      button.type = 'button';
      button.textContent = '复制';
      button.addEventListener('click', async () => {
        try {
          if (navigator.clipboard) await navigator.clipboard.writeText(code.textContent);
          else {
            const range = document.createRange();
            range.selectNodeContents(code);
            const selection = getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
            const copied = document.execCommand('copy');
            selection.removeAllRanges();
            if (!copied) throw new Error('Clipboard unavailable');
          }
          button.textContent = '已复制！';
        } catch { button.textContent = '复制失败，请手动选择'; }
        setTimeout(() => { button.textContent = '复制'; }, 2000);
      });
      container.append(button);
    });
    document.getElementById('top-link')?.classList.toggle('hidden', scrollY <= innerHeight);
  };

  const syncHead = (next) => {
    document.title = next.title;
    const selectors = 'meta[name="description"],meta[name="keywords"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[rel="alternate"],script[type="application/ld+json"]';
    document.head.querySelectorAll(selectors).forEach((item) => item.remove());
    next.head.querySelectorAll(selectors).forEach((item) => document.head.append(item.cloneNode(true)));
    // Keep shared CSS mounted; add any page-specific styles before displaying it.
    next.head.querySelectorAll('link[rel="stylesheet"],link[rel="preload stylesheet"]').forEach((link) => {
      if (![...document.head.querySelectorAll('link[href]')].some((old) => old.href === link.href)) {
        document.head.append(link.cloneNode(true));
      }
    });
  };

  const loadPageScripts = async (next) => {
    // PaperMod bundles Fuse.js with our search lifecycle only on search pages.
    const search = [...next.head.querySelectorAll('script[src]')].find((script) => /\/assets\/js\/search[.]/.test(script.src));
    if (!search) return;
    const src = search.src;
    if ([...document.head.querySelectorAll('script[src]')].some((script) => script.src === src)) return;
    if (!loadedScripts.has(src)) {
      loadedScripts.set(src, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.integrity = search.integrity;
        script.crossOrigin = search.crossOrigin;
        script.onload = resolve;
        script.onerror = () => {
          script.remove();
          loadedScripts.delete(src);
          reject(new Error('Search script unavailable'));
        };
        document.head.append(script);
      }));
    }
    await loadedScripts.get(src);
  };

  const restoreScroll = (url, position) => {
    if (position) scrollTo(position[0], position[1]);
    else if (url.hash) {
      let id;
      try { id = decodeURIComponent(url.hash.slice(1)); } catch { id = url.hash.slice(1); }
      const anchor = document.getElementById(id);
      if (anchor) anchor.scrollIntoView();
      else scrollTo(0, 0);
    } else scrollTo(0, 0);
  };

  const navigate = async (url, { pop = false, position = null } = {}) => {
    request?.abort();
    clearTimeout(scrollTimer);
    const controller = new AbortController();
    request = controller;
    document.querySelector('main').setAttribute('aria-busy', 'true');
    document.body.dataset.navigating = 'true';
    try {
      const response = await fetch(url.href, { signal: controller.signal, cache: 'no-cache' });
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw new Error('Not a page');
      const next = new DOMParser().parseFromString(await response.text(), 'text/html');
      const main = next.querySelector('main.main');
      if (!main || !next.getElementById('blog-navigation')) throw new Error('Not a blog page');
      if (controller.signal.aborted) return;
      if (!pop) {
        saveScroll();
        history.pushState({ blogPage: pageKey(url), blogScroll: [0, 0] }, '', url.href);
      }
      activePage = pageKey(url);
      syncHead(next);
      document.body.className = next.body.className;
      const menu = next.getElementById('menu');
      if (menu) document.getElementById('menu').replaceChildren(...menu.childNodes);
      document.querySelector('main.main').replaceWith(main);
      initPage();
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
      restoreScroll(url, position);
      await loadPageScripts(next);
      if (controller.signal.aborted) return;
      document.dispatchEvent(new Event('blog:navigated'));
      status.textContent = `已打开：${document.title}`;
    } catch (error) {
      if (!controller.signal.aborted && error.name !== 'AbortError') location.assign(url.href);
    } finally {
      if (request === controller) {
        document.body.removeAttribute('data-navigating');
        document.querySelector('main')?.removeAttribute('aria-busy');
      }
    }
  };

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !url.pathname.startsWith(root.pathname)) return;
    if (!url.pathname.endsWith('/') && !url.pathname.endsWith('.html')) return;
    if (pageKey(url) === activePage) return; // Let native in-page anchors work.
    event.preventDefault();
    navigate(url);
  });
  addEventListener('popstate', (event) => {
    clearTimeout(scrollTimer);
    const url = new URL(location.href);
    if (pageKey(url) === activePage) restoreScroll(url, event.state?.blogScroll);
    else navigate(url, { pop: true, position: event.state?.blogScroll });
  });
  initPage();
})();
