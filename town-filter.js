(() => {
  'use strict';

  const searchInput = document.querySelector('#town-search');
  const countEl = document.querySelector('#town-count');
  const emptyEl = document.querySelector('#town-empty');
  const group = document.querySelector('#town-buildings');
  const filterButtons = Array.from(document.querySelectorAll('[data-filter-category]'));
  if (!group) return;

  const panels = Array.from(group.querySelectorAll('details.panel'));
  const total = panels.length;
  let activeCategory = 'all';

  function applyFilter() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visible = 0;

    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const cat = panel.dataset.category || '';
      const haystack = ((panel.dataset.search || '') + ' ' + panel.textContent).toLowerCase();
      const catMatch = activeCategory === 'all' || cat === activeCategory;
      const textMatch = query === '' || haystack.includes(query);
      const show = catMatch && textMatch;
      panel.hidden = !show;
      if (show) visible++;
    }

    if (countEl) {
      countEl.textContent =
        'Showing ' +
        visible +
        ' of ' +
        total +
        ' ' +
        (total === 1 ? 'building' : 'buildings') +
        '.';
    }

    if (emptyEl) {
      emptyEl.hidden = visible > 0;
    }
  }

  for (let i = 0; i < filterButtons.length; i++) {
    const btn = filterButtons[i];
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filterCategory || 'all';
      for (let j = 0; j < filterButtons.length; j++) {
        const other = filterButtons[j];
        other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
      }
      applyFilter();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilter);
    searchInput.addEventListener('search', applyFilter);
  }

  applyFilter();
})();
