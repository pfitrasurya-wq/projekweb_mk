(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const emptyEl = document.getElementById('cart-empty');
  const filledEl = document.getElementById('cart-filled');
  const listEl = document.getElementById('cart-items-list');
  const countEyebrow = document.getElementById('cart-count-eyebrow');
  const subtotalEl = document.getElementById('summary-subtotal');
  const totalEl = document.getElementById('summary-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  const TRASH_SVG =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M2.5 4.25H13.5M6 4.25V2.75H10V4.25M4.25 4.25L4.85 13.25H11.15L11.75 4.25" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  function render() {
    const items = store.getItems();
    const totalQty = store.getCount();

    if (countEyebrow) {
      countEyebrow.textContent = totalQty + ' PRODUK';
    }

    if (!items.length) {
      if (emptyEl) emptyEl.hidden = false;
      if (filledEl) filledEl.hidden = true;
      if (listEl) listEl.innerHTML = '';
      if (subtotalEl) subtotalEl.textContent = store.formatRupiah(0);
      if (totalEl) totalEl.textContent = store.formatRupiah(0);
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (filledEl) filledEl.hidden = false;

    if (listEl) {
      listEl.innerHTML = items.map(function (item) {
        const product = store.CATALOG[item.slug];
        if (!product) return '';
        const lineTotal = product.priceNumber * item.qty;
        return (
          '<article class="cart-item" data-slug="' + item.slug + '" data-size="' + item.size + '">' +
            '<a href="detail-produk.html?id=' + item.slug + '" class="cart-item-thumb">' +
              '<img src="' + product.image + '" alt="' + product.name + ' warna ' + product.color + '">' +
            '</a>' +
            '<div class="cart-item-info">' +
              '<p class="cart-item-meta">' + product.color + ' &middot; UKURAN ' + item.size + '</p>' +
              '<a href="detail-produk.html?id=' + item.slug + '" class="cart-item-name">' + product.name + '</a>' +
              '<p class="cart-item-unit">' + product.priceFormatted + '</p>' +
              '<div class="cart-stepper" aria-label="Ubah jumlah ' + product.name + '">' +
                '<button type="button" class="cart-qty-btn" data-action="dec" aria-label="Kurangi jumlah">&minus;</button>' +
                '<span class="cart-qty-val">' + item.qty + '</span>' +
                '<button type="button" class="cart-qty-btn" data-action="inc" aria-label="Tambah jumlah">+</button>' +
              '</div>' +
            '</div>' +
            '<div class="cart-item-actions">' +
              '<p class="cart-item-total">' + store.formatRupiah(lineTotal) + '</p>' +
              '<button type="button" class="cart-remove-btn" data-action="remove" aria-label="Hapus ' + product.name + '">' +
                TRASH_SVG +
                '<span>Hapus</span>' +
              '</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    const subtotal = store.getSubtotal();
    const estimate = subtotal + store.SHIPPING_ESTIMATE;
    if (subtotalEl) subtotalEl.textContent = store.formatRupiah(subtotal);
    if (totalEl) totalEl.textContent = store.formatRupiah(estimate);
  }

  if (listEl) {
    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const row = btn.closest('.cart-item');
      if (!row) return;
      const slug = row.dataset.slug;
      const size = row.dataset.size;
      const action = btn.dataset.action;

      const items = store.getItems();
      const target = items.find(function (item) {
        return item.slug === slug && item.size === size;
      });
      if (!target) return;

      if (action === 'dec') {
        store.updateQty(slug, size, target.qty - 1);
      } else if (action === 'inc') {
        store.updateQty(slug, size, target.qty + 1);
      } else if (action === 'remove') {
        store.removeItem(slug, size);
        store.showToast('Produk dihapus dari keranjang.', false);
      }
      render();
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function () {
      const totalQty = store.getCount();
      if (!totalQty) return;
      window.location.href = 'checkout.html';
    });
  }

  window.addEventListener('storage', render);
  render();
})();
