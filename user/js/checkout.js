(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const ORDERS_KEY = 'frayo_orders_v1';

  const form = document.getElementById('checkout-form');
  const layoutEl = document.getElementById('checkout-layout');
  const successEl = document.getElementById('checkout-success');
  const stepEyebrowEl = document.getElementById('checkout-step-eyebrow');
  const titleEl = document.getElementById('checkout-title');

  const subtotalEl = document.getElementById('checkout-subtotal');
  const shippingEl = document.getElementById('checkout-shipping');
  const totalEl = document.getElementById('checkout-total');
  const itemsEl = document.getElementById('checkout-items');
  const submitBtn = document.getElementById('checkout-submit-btn');

  const shippingInputs = document.querySelectorAll('input[name="pengiriman"]');
  const paymentInputs = document.querySelectorAll('input[name="pembayaran"]');

  function getSelectedShipping() {
    const checked = document.querySelector('input[name="pengiriman"]:checked');
    if (!checked) return { value: 'reguler', label: 'Reguler (3–5 hari)', cost: 15000 };
    return {
      value: checked.value,
      label: checked.dataset.label || checked.value,
      cost: parseInt(checked.dataset.cost, 10) || 0
    };
  }

  function getSelectedPayment() {
    const checked = document.querySelector('input[name="pembayaran"]:checked');
    if (!checked) return { value: 'bca', label: 'Transfer BCA' };
    return {
      value: checked.value,
      label: checked.dataset.label || checked.value
    };
  }

  function syncOptionCardUI(inputs) {
    inputs.forEach(function (input) {
      const card = input.closest('.option-card');
      if (card) card.classList.toggle('is-selected', input.checked);
    });
  }

  function renderSummary() {
    const items = store.getItems();
    const shipping = getSelectedShipping();
    const subtotal = store.getSubtotal();
    const total = items.length ? subtotal + shipping.cost : 0;

    if (subtotalEl) subtotalEl.textContent = store.formatRupiah(subtotal);
    if (shippingEl) {
      shippingEl.textContent = shipping.cost === 0 ? 'Gratis' : store.formatRupiah(shipping.cost);
    }
    if (totalEl) totalEl.textContent = store.formatRupiah(total);

    if (!items.length) {
      if (itemsEl) {
        itemsEl.innerHTML =
          '<p class="summary-empty-note">Keranjangmu kosong. <a href="katalog.html">Pilih produk dulu</a> untuk checkout.</p>';
      }
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    if (submitBtn) submitBtn.disabled = false;
    if (itemsEl) {
      itemsEl.innerHTML = items.map(function (item) {
        const product = store.CATALOG[item.slug];
        if (!product) return '';
        const lineTotal = product.priceNumber * item.qty;
        const colorLabel = product.color.charAt(0) + product.color.slice(1).toLowerCase();
        return (
          '<div class="summary-item">' +
            '<div class="summary-thumb-wrap">' +
              '<div class="summary-thumb">' +
                '<img src="' + product.image + '" alt="' + product.name + ' warna ' + product.color + '">' +
              '</div>' +
              '<span class="summary-qty-badge">' + item.qty + '</span>' +
            '</div>' +
            '<div class="summary-item-info">' +
              '<p class="summary-item-name">' + product.name + '</p>' +
              '<p class="summary-item-meta">' + colorLabel + ' &middot; ' + item.size + '</p>' +
            '</div>' +
            '<p class="summary-item-price">' + store.formatRupiah(lineTotal) + '</p>' +
          '</div>'
        );
      }).join('');
    }
  }

  function saveOrder(order) {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const orders = Array.isArray(list) ? list : [];
      orders.unshift(order);
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (err) {
      // Ignore storage quota errors
    }
  }

  shippingInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      syncOptionCardUI(shippingInputs);
      renderSummary();
    });
  });

  paymentInputs.forEach(function (input) {
    input.addEventListener('change', function () {
      syncOptionCardUI(paymentInputs);
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const items = store.getItems();
      if (!items.length) {
        store.showToast('Keranjang masih kosong.', false);
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const nama = document.getElementById('co-nama').value.trim();
      const wa = document.getElementById('co-wa').value.trim();
      const alamat = document.getElementById('co-alamat').value.trim();
      const kota = document.getElementById('co-kota').value.trim();
      const kodepos = document.getElementById('co-kodepos').value.trim();

      const shipping = getSelectedShipping();
      const payment = getSelectedPayment();
      const subtotal = store.getSubtotal();
      const total = subtotal + shipping.cost;
      const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
      let suffix = '';
      for (let i = 0; i < 4; i++) {
        suffix += letters.charAt(Math.floor(Math.random() * letters.length));
      }
      const orderCode = 'FRY-' + suffix;

      const createdAt = new Date().toISOString();
      saveOrder({
        id: orderCode,
        createdAt: createdAt,
        recipient: nama,
        whatsapp: wa,
        address: alamat + ', ' + kota + ' ' + kodepos,
        addressLine: alamat,
        cityZip: kota + ' ' + kodepos,
        shipping: shipping.label,
        shippingCost: shipping.cost,
        payment: payment.label,
        paymentValue: payment.value,
        subtotal: subtotal,
        total: total,
        stepIndex: 0,
        status: 'Menunggu pembayaran',
        items: items,
        history: [{ step: 0, label: 'Menunggu pembayaran', time: createdAt }]
      });

      store.clear();
      window.location.href = 'konfirmasi-pesanan.html?order=' + encodeURIComponent(orderCode);
    });
  }

  window.addEventListener('storage', renderSummary);
  syncOptionCardUI(shippingInputs);
  syncOptionCardUI(paymentInputs);
  renderSummary();
})();
