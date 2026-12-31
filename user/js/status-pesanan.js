/* ==========================================================================
   FRAYO — Halaman Status Pesanan Interaktif (user/js/status-pesanan.js)
   Melacak progres pesanan melalui 5 tahap (Menunggu pembayaran hingga Diterima),
   mencatat riwayat waktu setiap perubahan, menampilkan rincian item & pembayaran,
   serta menyediakan aksi kontekstual dan tombol "Pesan lagi".
   ========================================================================== */
(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const ORDERS_KEY = 'frayo_orders_v1';

  // Konfigurasi 5 tahapan status pesanan beserta kelas badge warnanya
  const STEPS = [
    { key: 'pending', label: 'Menunggu pembayaran', pillClass: 'status-pill--pending' },
    { key: 'verify', label: 'Menunggu verifikasi', pillClass: 'status-pill--verify' },
    { key: 'process', label: 'Diproses', pillClass: 'status-pill--process' },
    { key: 'ship', label: 'Dikirim', pillClass: 'status-pill--ship' },
    { key: 'done', label: 'Diterima', pillClass: 'status-pill--done' }
  ];

  const CHECK_SVG =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M3.5 8.25L6.5 11.25L12.5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  // Data pesanan contoh jika halaman dibuka langsung tanpa melakukan checkout
  const DEMO_ORDER = {
    id: 'FRY-VUCE',
    createdAt: '2026-12-15T16:52:00',
    recipient: 'Rani Pratiwi',
    whatsapp: '081298765432',
    addressLine: 'Jl. Gejayan No. 12',
    cityZip: 'Yogyakarta 55281',
    shipping: 'Reguler (3–5 hari)',
    shippingCost: 15000,
    payment: 'Transfer BCA',
    subtotal: 179000,
    total: 194000,
    stepIndex: 1,
    status: 'Menunggu verifikasi',
    items: [{ slug: 'pique-polo-navy', size: 'S', qty: 1 }],
    history: [
      { step: 0, label: 'Menunggu pembayaran', time: '2026-12-15T16:52:00' },
      { step: 1, label: 'Menunggu verifikasi', time: '2026-12-15T16:54:00' }
    ]
  };

  // Helper membaca dan menyimpan daftar pesanan di localStorage
  function getOrders() {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function saveOrders(list) {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
    } catch (err) {
      // Ignore storage quota errors
    }
  }

  // Memformat waktu ISO menjadi teks singkat bahasa Indonesia (contoh: "15 Des, 16.52")
  function formatShortTime(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return d.getDate() + ' ' + months[d.getMonth()] + ', ' + hh + '.' + mm;
  }

  // Menjamin struktur stepIndex dan array history selalu lengkap pada data pesanan
  function normalizeOrder(order) {
    const out = Object.assign({}, order);
    if (typeof out.stepIndex !== 'number') {
      if (out.status === 'Menunggu verifikasi admin' || out.status === 'Menunggu verifikasi') {
        out.stepIndex = 1;
      } else {
        out.stepIndex = 0;
      }
    }
    out.stepIndex = Math.max(0, Math.min(STEPS.length - 1, out.stepIndex));
    if (!Array.isArray(out.history) || !out.history.length) {
      out.history = [{ step: 0, label: STEPS[0].label, time: out.createdAt || new Date().toISOString() }];
      for (let i = 1; i <= out.stepIndex; i++) {
        out.history.push({ step: i, label: STEPS[i].label, time: out.confirmedAt || new Date().toISOString() });
      }
    }
    return out;
  }

  // Memilih pesanan aktif berdasarkan ?order=, pesanan terbaru, atau fallback DEMO_ORDER
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('order');
  const paidFlag = params.get('paid') === '1';

  const savedOrders = getOrders();
  let isPersisted = false;
  let activeOrder = null;

  if (requestedId) {
    const found = savedOrders.find(function (o) { return o && o.id === requestedId; });
    if (found) {
      activeOrder = normalizeOrder(found);
      isPersisted = true;
    }
  }
  if (!activeOrder && savedOrders.length) {
    activeOrder = normalizeOrder(savedOrders[0]);
    isPersisted = true;
  }
  if (!activeOrder) {
    activeOrder = normalizeOrder(DEMO_ORDER);
  }

  const bcOrder = document.getElementById('breadcrumb-order');
  const dateEyebrow = document.getElementById('order-date-eyebrow');
  const titleEl = document.getElementById('order-title');
  const pillEl = document.getElementById('order-status-pill');
  const stepperEl = document.getElementById('stepper-list');
  const itemsEl = document.getElementById('order-items-list');
  const actionsEl = document.getElementById('status-actions-bar');
  const subtotalEl = document.getElementById('order-subtotal');
  const shipLabelEl = document.getElementById('order-shipping-label');
  const shipCostEl = document.getElementById('order-shipping-cost');
  const totalEl = document.getElementById('order-total');
  const payMethodEl = document.getElementById('order-payment-method');
  const addressEl = document.getElementById('order-address');
  const historyEl = document.getElementById('order-history-list');

  // Menyimpan perubahan status pesanan aktif ke localStorage (jika bukan data demo)
  function persistActiveOrder() {
    if (!isPersisted) return;
    const list = getOrders();
    const idx = list.findIndex(function (o) { return o && o.id === activeOrder.id; });
    if (idx !== -1) {
      list[idx] = activeOrder;
      saveOrders(list);
    }
  }

  // Mengubah tahap pesanan aktif, memperbarui riwayat waktu, dan merender ulang tampilan
  function setStep(targetIndex, toastMsg) {
    const clamped = Math.max(0, Math.min(STEPS.length - 1, targetIndex));
    if (clamped === activeOrder.stepIndex) return;

    const nowIso = new Date().toISOString();
    if (clamped > activeOrder.stepIndex) {
      for (let i = activeOrder.stepIndex + 1; i <= clamped; i++) {
        const exists = activeOrder.history.some(function (h) { return h.step === i; });
        if (!exists) {
          activeOrder.history.push({ step: i, label: STEPS[i].label, time: nowIso });
        }
      }
    } else {
      activeOrder.history = activeOrder.history.filter(function (h) { return h.step <= clamped; });
    }

    activeOrder.stepIndex = clamped;
    activeOrder.status = STEPS[clamped].label;
    persistActiveOrder();
    render();
    store.showToast(toastMsg || ('Status pesanan diubah ke: ' + STEPS[clamped].label), false);
  }

  function getStepTime(index) {
    const entry = activeOrder.history.find(function (h) { return h.step === index; });
    return entry ? formatShortTime(entry.time) : '';
  }

  // Merender seluruh isi halaman status pesanan sesuai tahap aktif
  function render() {
    const stepMeta = STEPS[activeOrder.stepIndex];

    document.title = 'Pesanan ' + activeOrder.id + ' — FRAYO | Premium Streetwear';
    if (bcOrder) bcOrder.textContent = activeOrder.id;
    if (dateEyebrow) dateEyebrow.textContent = 'DIPESAN ' + formatShortTime(activeOrder.createdAt).toUpperCase();
    if (titleEl) titleEl.textContent = 'Pesanan ' + activeOrder.id;
    if (pillEl) {
      pillEl.textContent = stepMeta.label;
      pillEl.className = 'status-pill ' + stepMeta.pillClass;
    }

    // Stepper interaktif 5 tahap
    if (stepperEl) {
      stepperEl.innerHTML = STEPS.map(function (step, idx) {
        const cls = idx < activeOrder.stepIndex
          ? 'is-done'
          : (idx === activeOrder.stepIndex ? 'is-current' : '');
        const nodeContent = idx <= activeOrder.stepIndex ? CHECK_SVG : String(idx + 1);
        const timeStr = idx <= activeOrder.stepIndex ? getStepTime(idx) : '';
        return (
          '<li class="stepper-step ' + cls + '">' +
            '<button type="button" class="step-node" data-step="' + idx + '" aria-label="Ubah status ke ' + step.label + '">' +
              nodeContent +
            '</button>' +
            '<div class="step-copy">' +
              '<span class="step-label">' + step.label + '</span>' +
              '<span class="step-time">' + timeStr + '</span>' +
            '</div>' +
          '</li>'
        );
      }).join('');
    }

    // Daftar produk yang dipesan
    if (itemsEl) {
      itemsEl.innerHTML = activeOrder.items.map(function (item) {
        const product = store.CATALOG[item.slug];
        if (!product) return '';
        const colorLabel = product.color.charAt(0) + product.color.slice(1).toLowerCase();
        return (
          '<div class="order-item">' +
            '<a href="detail-produk.html?id=' + product.slug + '" class="order-item-thumb">' +
              '<img src="' + product.image + '" alt="' + product.name + ' warna ' + product.color + '">' +
            '</a>' +
            '<div class="order-item-info">' +
              '<a href="detail-produk.html?id=' + product.slug + '" class="order-item-name">' + product.name + ' &mdash; ' + colorLabel + '</a>' +
              '<p class="order-item-meta">Ukuran ' + item.size + ' &middot; ' + item.qty + ' &times; ' + product.priceFormatted + '</p>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    // Tombol aksi kontekstual sesuai tahap pesanan saat ini
    if (actionsEl) {
      let html = '';
      if (activeOrder.stepIndex === 0) {
        html =
          '<a href="konfirmasi-pesanan.html?order=' + encodeURIComponent(activeOrder.id) + '" class="btn-status-primary">Selesaikan pembayaran</a>' +
          '<button type="button" class="btn-status-secondary" data-next-step="1">Simulasi sudah bayar</button>';
      } else if (activeOrder.stepIndex === 1) {
        html = '<button type="button" class="btn-status-primary" data-next-step="2">Proses pesanan</button>';
      } else if (activeOrder.stepIndex === 2) {
        html = '<button type="button" class="btn-status-primary" data-next-step="3">Tandai dikirim</button>';
      } else if (activeOrder.stepIndex === 3) {
        html = '<button type="button" class="btn-status-primary" data-next-step="4">Pesanan diterima</button>';
      } else {
        html =
          '<button type="button" class="btn-status-primary" id="reorder-btn">Pesan lagi</button>' +
          '<a href="katalog.html" class="btn-status-secondary">Belanja di katalog</a>';
      }
      actionsEl.innerHTML = html;
    }

    // Ringkasan pembayaran
    if (subtotalEl) subtotalEl.textContent = store.formatRupiah(activeOrder.subtotal);
    if (shipLabelEl) shipLabelEl.textContent = activeOrder.shipping || 'Pengiriman';
    if (shipCostEl) {
      shipCostEl.textContent = activeOrder.shippingCost === 0
        ? 'Gratis'
        : store.formatRupiah(activeOrder.shippingCost);
    }
    if (totalEl) totalEl.textContent = store.formatRupiah(activeOrder.total);
    if (payMethodEl) payMethodEl.textContent = activeOrder.payment || '-';

    // Alamat pengiriman
    if (addressEl) {
      const line1 = activeOrder.recipient + ' · ' + activeOrder.whatsapp;
      const line2 = activeOrder.addressLine || activeOrder.address || '';
      const line3 = activeOrder.cityZip || '';
      addressEl.innerHTML = [line1, line2, line3].filter(Boolean).join('<br>');
    }

    // Log riwayat perubahan status (diurutkan dari yang terbaru)
    if (historyEl) {
      const reversed = activeOrder.history.slice().reverse();
      historyEl.innerHTML = reversed.map(function (entry) {
        return (
          '<li class="history-row">' +
            '<span class="history-label">' + entry.label + '</span>' +
            '<span class="history-time">' + formatShortTime(entry.time) + '</span>' +
          '</li>'
        );
      }).join('');
    }
  }

  // Klik langsung pada bulatan stepper untuk berpindah tahap (simulasi interaktif)
  if (stepperEl) {
    stepperEl.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-step]');
      if (!btn) return;
      const targetStep = parseInt(btn.dataset.step, 10);
      setStep(targetStep);
    });
  }

  // Listener tombol aksi lanjut tahap maupun tombol "Pesan lagi"
  if (actionsEl) {
    actionsEl.addEventListener('click', function (e) {
      const stepBtn = e.target.closest('button[data-next-step]');
      if (stepBtn) {
        const nextIdx = parseInt(stepBtn.dataset.nextStep, 10);
        const msg = nextIdx === 1
          ? 'Terima kasih! Pembayaran akan diverifikasi'
          : (nextIdx === 4 ? 'Terima kasih! Pesanan telah selesai.' : '');
        setStep(nextIdx, msg);
        return;
      }

      const reorderBtn = e.target.closest('#reorder-btn');
      if (reorderBtn) {
        activeOrder.items.forEach(function (item) {
          store.addItem(item.slug, item.size, item.qty, { silent: true });
        });
        store.showToast('Produk pesanan ditambahkan kembali ke keranjang.', true);
      }
    });
  }

  render();

  if (paidFlag) {
    store.showToast('Terima kasih! Pembayaran akan diverifikasi', false);
    history.replaceState(null, '', 'status-pesanan.html?order=' + encodeURIComponent(activeOrder.id));
  }
})();
