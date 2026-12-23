(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const gridEl = document.querySelector('.catalog-grid');
  const countEl = document.querySelector('.catalog-count');
  const sortEl = document.querySelector('.sort-select');
  const categoryTabs = document.querySelectorAll('.category-pill');
  const priceRadios = document.querySelectorAll('input[name="harga"]');
  const searchForm = document.querySelector('.search-box');
  const searchInput = document.querySelector('.search-box input[name="q"]');

  if (!gridEl) return;

  const CARD_STAR_PATH =
    '<path d="M7 1.2L8.75 4.75L12.65 5.32L9.82 8.07L10.49 11.95L7 10.12L3.51 11.95L4.18 8.07L1.35 5.32L5.25 4.75L7 1.2Z"/>';

  let activeCategory = 'semua';
  let activePrice = 'semua';
  let activeQuery = '';
  let activeSort = 'terbaru';

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q');
  if (initialQuery) {
    activeQuery = initialQuery.trim().toLowerCase();
    if (searchInput) searchInput.value = initialQuery.trim();
  }

  function categoryFromHash() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (['kaos', 'kemeja', 'polo', 'hoodie'].indexOf(hash) !== -1) {
      return hash;
    }
    return 'semua';
  }

  activeCategory = categoryFromHash();

  function renderStars(rating) {
    if (!rating) return '';
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) {
        html += '<svg class="star is-filled" viewBox="0 0 14 14">' + CARD_STAR_PATH + '</svg>';
      } else if (rating >= i - 0.5) {
        const gid = 'cat-half-' + String(rating).replace('.', '-') + '-' + i;
        html +=
          '<svg class="star" viewBox="0 0 14 14">' +
          '<defs><linearGradient id="' + gid + '"><stop offset="50%" stop-color="#141414"/><stop offset="50%" stop-color="#d8d8d6"/></linearGradient></defs>' +
          '<path fill="url(#' + gid + ')" d="M7 1.2L8.75 4.75L12.65 5.32L9.82 8.07L10.49 11.95L7 10.12L3.51 11.95L4.18 8.07L1.35 5.32L5.25 4.75L7 1.2Z"/>' +
          '</svg>';
      } else {
        html += '<svg class="star is-empty" viewBox="0 0 14 14">' + CARD_STAR_PATH + '</svg>';
      }
    }
    return (
      '<div class="product-rating" aria-label="Rating ' + rating.toFixed(1) + ' dari 5">' +
      '<span class="stars" aria-hidden="true">' + html + '</span>' +
      '<span class="rating-value">' + rating.toFixed(1) + '</span>' +
      '</div>'
    );
  }

  function getFilteredProducts() {
    const list = Object.keys(store.CATALOG).map(function (key) {
      return store.CATALOG[key];
    });

    const filtered = list.filter(function (product) {
      if (activeCategory !== 'semua' && product.categorySlug !== activeCategory) {
        return false;
      }

      if (activePrice === 'lt-150' && product.priceNumber >= 150000) return false;
      if (activePrice === '150-250' && (product.priceNumber < 150000 || product.priceNumber > 250000)) return false;
      if (activePrice === 'gt-250' && product.priceNumber <= 250000) return false;

      if (activeQuery) {
        const hay = (product.name + ' ' + product.color + ' ' + product.category).toLowerCase();
        if (hay.indexOf(activeQuery) === -1) return false;
      }

      return true;
    });

    filtered.sort(function (a, b) {
      if (activeSort === 'harga-rendah') return a.priceNumber - b.priceNumber;
      if (activeSort === 'harga-tinggi') return b.priceNumber - a.priceNumber;
      if (activeSort === 'rating') return b.rating - a.rating || a.defaultOrder - b.defaultOrder;
      return a.defaultOrder - b.defaultOrder;
    });

    return filtered;
  }

  function syncCategoryTabUI() {
    categoryTabs.forEach(function (tab) {
      const href = tab.getAttribute('href') || '';
      const tabCat = href.indexOf('#') !== -1 ? href.split('#')[1] : 'semua';
      const active = tabCat === activeCategory;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function render() {
    syncCategoryTabUI();
    const products = getFilteredProducts();

    if (countEl) {
      countEl.textContent = products.length + ' produk';
    }

    if (!products.length) {
      gridEl.innerHTML =
        '<div class="catalog-empty">' +
          '<p class="catalog-empty-title">Tidak ada produk yang cocok</p>' +
          '<p class="catalog-empty-sub">Coba ubah kata kunci pencarian atau filter lainnya.</p>' +
          '<button type="button" class="category-pill is-active" id="reset-filters-btn">Reset filter</button>' +
        '</div>';
      const resetBtn = document.getElementById('reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          activeCategory = 'semua';
          activePrice = 'semua';
          activeQuery = '';
          activeSort = 'terbaru';
          if (searchInput) searchInput.value = '';
          if (sortEl) sortEl.value = 'terbaru';
          priceRadios.forEach(function (r) { r.checked = r.value === 'semua'; });
          history.replaceState(null, '', 'katalog.html');
          render();
        });
      }
      return;
    }

    gridEl.innerHTML = products.map(function (product) {
      const badgeHtml = product.isNew ? '<span class="badge-new">BARU</span>' : '';
      return (
        '<article class="product-card">' +
          '<a href="detail-produk.html?id=' + product.slug + '" class="product-link">' +
            '<div class="product-media">' +
              badgeHtml +
              '<img src="' + product.image + '" alt="' + product.name + ' warna ' + product.color + '" loading="lazy">' +
            '</div>' +
            '<div class="product-info">' +
              '<div class="product-meta-row">' +
                '<span class="product-color">' + product.color + '</span>' +
                '<span class="product-price">' + product.priceFormatted + '</span>' +
              '</div>' +
              '<h3 class="product-name">' + product.name + '</h3>' +
              renderStars(product.rating) +
            '</div>' +
          '</a>' +
        '</article>'
      );
    }).join('');
  }

  categoryTabs.forEach(function (tab) {
    tab.addEventListener('click', function (e) {
      e.preventDefault();
      const href = tab.getAttribute('href') || '';
      activeCategory = href.indexOf('#') !== -1 ? href.split('#')[1] : 'semua';
      history.replaceState(null, '', activeCategory === 'semua' ? 'katalog.html' : 'katalog.html#' + activeCategory);
      render();
    });
  });

  priceRadios.forEach(function (radio) {
    radio.addEventListener('change', function () {
      if (radio.checked) {
        activePrice = radio.value;
        render();
      }
    });
  });

  if (sortEl) {
    sortEl.addEventListener('change', function () {
      activeSort = sortEl.value;
      render();
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      activeQuery = searchInput.value.trim().toLowerCase();
      render();
    });
  }

  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (searchInput) {
        activeQuery = searchInput.value.trim().toLowerCase();
      }
      render();
    });
  }

  window.addEventListener('hashchange', function () {
    activeCategory = categoryFromHash();
    render();
  });

  render();
})();
