(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const DEFAULT_SLUG = 'loopback-hoodie-heather';
  const params = new URLSearchParams(window.location.search);
  const requestedSlug = params.get('id');
  const activeSlug = (requestedSlug && store.CATALOG[requestedSlug]) ? requestedSlug : DEFAULT_SLUG;
  const product = store.CATALOG[activeSlug];

  const mainImg = document.getElementById('gallery-main-img');
  const thumbsWrap = document.getElementById('gallery-thumbs');

  if (product) {
    const heroImage = product.detailImage || product.image;
    document.title = product.name + ' — FRAYO | Premium Streetwear';

    const bcCat = document.getElementById('breadcrumb-category');
    const bcProd = document.getElementById('breadcrumb-product');
    const catColor = document.getElementById('detail-category-color');
    const titleEl = document.getElementById('detail-title');
    const priceEl = document.getElementById('detail-price');
    const descEl = document.getElementById('detail-desc');
    const matEl = document.getElementById('detail-material');
    const careEl = document.getElementById('detail-care');

    if (bcCat) {
      bcCat.textContent = product.category;
      bcCat.href = 'katalog.html#' + product.categorySlug;
    }
    if (bcProd) bcProd.textContent = product.name.toUpperCase();
    if (catColor) catColor.textContent = product.category + ' · ' + product.color;
    if (titleEl) titleEl.textContent = product.name;
    if (priceEl) priceEl.textContent = product.priceFormatted;
    if (descEl) descEl.textContent = product.desc;
    if (matEl) matEl.textContent = product.material;
    if (careEl) careEl.textContent = product.care;

    if (mainImg) {
      mainImg.src = heroImage;
      mainImg.alt = product.name + ' warna ' + product.color;
    }

    if (thumbsWrap) {
      if (product.closeup) {
        const btns = thumbsWrap.querySelectorAll('.thumb-btn');
        if (btns[0]) {
          btns[0].dataset.src = heroImage;
          const img0 = btns[0].querySelector('img');
          if (img0) img0.src = heroImage;
        }
        if (btns[1]) {
          btns[1].dataset.src = product.closeup;
          const img1 = btns[1].querySelector('img');
          if (img1) img1.src = product.closeup;
          btns[1].hidden = false;
        }
      } else {
        thumbsWrap.innerHTML =
          '<button type="button" class="thumb-btn is-active" data-src="' + heroImage + '" aria-label="Tampilan ' + product.name + '">' +
          '<img src="' + heroImage + '" alt="">' +
          '</button>';
      }
    }
  }

  // Thumbnail switcher
  if (thumbsWrap && mainImg) {
    thumbsWrap.addEventListener('click', function (e) {
      const btn = e.target.closest('.thumb-btn');
      if (!btn) return;
      const newSrc = btn.dataset.src;
      if (!newSrc) return;
      mainImg.src = newSrc;
      thumbsWrap.querySelectorAll('.thumb-btn').forEach(function (item) {
        item.classList.toggle('is-active', item === btn);
      });
    });
  }

  // Size selection
  let selectedSize = null;
  const sizeButtons = document.querySelectorAll('.size-choice');
  const cartBtn = document.getElementById('btn-cart');
  const buyBtn = document.getElementById('btn-buy');

  sizeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedSize = btn.dataset.size;
      sizeButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-checked', active ? 'true' : 'false');
      });
      if (cartBtn) {
        cartBtn.disabled = false;
        cartBtn.textContent = 'Tambah ke keranjang';
      }
      if (buyBtn) {
        buyBtn.disabled = false;
      }
    });
  });

  // Quantity stepper
  let qty = 1;
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus = document.getElementById('qty-plus');
  const qtyValue = document.getElementById('qty-value');

  function renderQty() {
    if (qtyValue) qtyValue.textContent = String(qty);
  }

  if (qtyMinus) {
    qtyMinus.addEventListener('click', function () {
      if (qty > 1) {
        qty -= 1;
        renderQty();
      }
    });
  }

  if (qtyPlus) {
    qtyPlus.addEventListener('click', function () {
      if (qty < 99) {
        qty += 1;
        renderQty();
      }
    });
  }

  // Add to cart -> persist in localStorage + toast feedback
  let resetTimer = null;
  if (cartBtn) {
    cartBtn.addEventListener('click', function () {
      if (!selectedSize || cartBtn.disabled) return;
      store.addItem(activeSlug, selectedSize, qty);
      cartBtn.textContent = 'Ditambahkan ✓';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        cartBtn.textContent = 'Tambah ke keranjang';
      }, 1500);
    });
  }

  // Buy now -> persist in localStorage + go straight to keranjang.html
  if (buyBtn) {
    buyBtn.addEventListener('click', function () {
      if (!selectedSize || buyBtn.disabled) return;
      store.addItem(activeSlug, selectedSize, qty, { silent: true });
      window.location.href = 'keranjang.html';
    });
  }

  // Tabs & Panduan ukuran trigger
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const sizeGuideBtn = document.getElementById('open-size-guide');
  const tabsSection = document.getElementById('detail-tabs');

  function activateTab(tabName) {
    tabBtns.forEach(function (btn) {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    tabPanels.forEach(function (panel) {
      const active = panel.id === 'panel-' + tabName;
      panel.hidden = !active;
    });
  }

  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.dataset.tab);
    });
  });

  if (sizeGuideBtn && tabsSection) {
    sizeGuideBtn.addEventListener('click', function () {
      activateTab('ukuran');
      tabsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();
