/* ==========================================================================
   FRAYO — Halaman Blog (user/js/blog.js)
   Mengatur filter kategori artikel (Semua, Perawatan, Styling, Studio)
   dengan menyembunyikan atau menampilkan kartu artikel sesuai tab yang dipilih.
   ========================================================================== */
(function () {
  const tabs = document.querySelectorAll('.blog-tab');
  const cards = document.querySelectorAll('.blog-card');

  if (!tabs.length || !cards.length) {
    return;
  }

  // Mengaktifkan tab terpilih dan menyaring kartu artikel sesuai kategori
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

  // Listener klik pada setiap tab filter kategori blog
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      applyFilter(tab.dataset.filter);
    });
  });
})();
