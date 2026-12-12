import * as params from '@params';

// Rebind to the current search page after navigation without touching audio.
let cleanup = () => {};
let indexPromise;
const initSearch = async () => {
  cleanup();
  const input = document.getElementById('searchInput');
  const results = document.getElementById('searchResults');
  if (!input || !results) return;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  cleanup = () => controller.abort();
  const settings = params.fuseOpts || {};
  const fuseOptions = {
    ignoreLocation: settings.ignorelocation ?? true,
    threshold: settings.threshold ?? 0.3,
    minMatchCharLength: settings.minmatchcharlength ?? 1,
    keys: settings.keys ?? ['title', 'summary', 'content'],
  };
  input.disabled = true;
  try {
    indexPromise ||= fetch(new URL('../index.json', location.href)).then((response) => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    }).catch((error) => { indexPromise = null; throw error; });
    const index = await indexPromise;
    if (controller.signal.aborted || !input.isConnected) return;
    const fuse = new Fuse(index, fuseOptions);
    input.disabled = false;
    input.focus({ preventScroll: true });
    const search = () => {
      const query = input.value.trim();
      results.replaceChildren();
      if (!query) return;
      const matches = fuse.search(query, { limit: settings.limit || 20 });
      matches.forEach(({ item }) => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.className = 'entry-link';
        link.href = item.permalink;
        link.setAttribute('aria-label', item.title);
        li.append(document.createTextNode(item.title), link);
        results.append(li);
      });
    };
    input.addEventListener('input', search, options);
    input.addEventListener('search', search, options);
    document.addEventListener('keydown', (event) => {
      if (!input.isConnected || !document.getElementById('searchbox')?.contains(document.activeElement)) return;
      const links = [...results.querySelectorAll('a')];
      const active = links.indexOf(document.activeElement);
      if (event.key === 'Escape') {
        input.value = '';
        search();
        input.focus();
      } else if (event.key === 'ArrowDown' && links.length) {
        event.preventDefault();
        links[Math.min(active + 1, links.length - 1)].focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        (links[active - 1] || input).focus();
      }
      results.querySelectorAll('li').forEach((li) => li.classList.toggle('focus', li.contains(document.activeElement)));
    }, options);
  } catch {
    if (!controller.signal.aborted && input.isConnected) input.placeholder = '搜索加载失败，请刷新重试';
  }
};
document.addEventListener('blog:navigated', initSearch);
if (document.readyState === 'loading') addEventListener('load', initSearch, { once: true });
else initSearch();
