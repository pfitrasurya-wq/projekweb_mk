(function () {
  const tabs = document.querySelectorAll('.blog-tab');
  const cards = document.querySelectorAll('.blog-card');

  if (!tabs.length || !cards.length) {
    return;
  }

  function applyFilter(filter) {
    tabs.forEach(function (tab) {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    cards.forEach(function (card) {
      const matches = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !matches);
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      applyFilter(tab.dataset.filter);
    });
  });
})();
