(() => {
  const BASE = '/rcsi/';

  const ensureSearchUI = (form) => {
    let box = form.parentElement.querySelector('.static-search-results');
    if (!box) {
      box = document.createElement('div');
      box.className = 'static-search-results';
      form.after(box);
    }
    return box;
  };

  let indexPromise = null;
  const loadIndex = () => {
    if (!indexPromise) {
      indexPromise = fetch(BASE + 'search-index.json')
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []);
    }
    return indexPromise;
  };

  const escapeHtml = (value) =>
    String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const renderSearch = async (form, rawQuery) => {
    const query = rawQuery.trim().toLocaleLowerCase('mk');
    const box = ensureSearchUI(form);
    if (!query) {
      box.innerHTML = '';
      return;
    }
    const items = await loadIndex();
    const matches = items.filter((item) => {
      const hay = `${item.title} ${item.category} ${item.description} ${item.body}`.toLocaleLowerCase('mk');
      return hay.includes(query);
    });
    if (!matches.length) {
      box.innerHTML = '<p class="static-search-empty">Нема пронајдени резултати за вашиот упит.</p>';
      return;
    }
    box.innerHTML = matches
      .slice(0, 12)
      .map(
        (item) => `
          <a class="static-search-hit" href="${escapeHtml(item.url)}">
            <span class="static-search-meta">${escapeHtml(item.category || 'Страница')}</span>
            <strong>${escapeHtml(item.title)}</strong>
            ${item.description ? `<small>${escapeHtml(item.description)}</small>` : ''}
          </a>`
      )
      .join('');
  };

  document.querySelectorAll('form[role="search"]').forEach((form) => {
    const input = form.querySelector('input[type="search"], input[name="s"]');
    if (!input) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      renderSearch(form, input.value);
    });
    input.addEventListener('input', () => {
      if (input.value.trim().length >= 2 || input.value.trim().length === 0) {
        renderSearch(form, input.value);
      }
    });
  });

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('s');
  if (initialQuery) {
    const dialog = document.querySelector('#search-dialog');
    const form = dialog && dialog.querySelector('form[role="search"]');
    const input = form && form.querySelector('input[name="s"]');
    if (dialog && form && input) {
      input.value = initialQuery;
      dialog.showModal();
      document.body.classList.add('locked');
      renderSearch(form, initialQuery);
    }
  }
})();
