/* ==========================================================================
   FRAYO — Halaman Konfirmasi Pesanan (user/js/konfirmasi-pesanan.js)
   Menampilkan instruksi pembayaran sesuai metode pilihan pembeli, batas waktu
   bayar (+24 jam), tombol salin nomor tujuan, dan tombol konfirmasi pembayaran
   yang memperbarui status pesanan ke "Menunggu verifikasi".
   ========================================================================== */
(function () {
  const store = window.FrayoCart;
  if (!store) return;

  const ORDERS_KEY = 'frayo_orders_v1';

  // Informasi rekening / ID tujuan pembayaran untuk setiap metode
  const PAYMENT_INFO = {
    bca: {
      method: 'Transfer BCA',
      account: '123 456 7890',
      copyValue: '1234567890',
      holder: 'a.n. FRAYO Studio'
    },
    mandiri: {
      method: 'Transfer Mandiri',
      account: '137 000 456 7890',
      copyValue: '1370004567890',
      holder: 'a.n. FRAYO Studio'
    },
    qris: {
      method: 'QRIS',
      account: 'ID1024008912345',
      copyValue: 'ID1024008912345',
      holder: 'NMID · FRAYO Studio Yogyakarta'
    },
    ewallet: {
      method: 'GoPay / OVO / DANA',
      account: '0812 3456 7890',
      copyValue: '081234567890',
      holder: 'a.n. FRAYO Studio'
    }
  };

  // Referensi elemen DOM untuk status pesanan, detail pembayaran, dan tombol aksi
  const badgeEl = document.getElementById('confirm-badge');
  const eyebrowEl = document.getElementById('confirm-eyebrow');
  const titleEl = document.getElementById('confirm-title');
  const deadlineEl = document.getElementById('confirm-deadline');
  const methodEl = document.getElementById('pay-method');
  const accountEl = document.getElementById('pay-account');
  const holderEl = document.getElementById('pay-holder');
  const totalEl = document.getElementById('pay-total');
  const stepTotalEl = document.getElementById('pay-step-total');
  const copyBtn = document.getElementById('copy-account-btn');
  const paidBtn = document.getElementById('confirm-paid-btn');
  const historyBtn = document.getElementById('order-history-btn');

  // Helper membaca dan menyimpan daftar pesanan pada localStorage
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

  // Memformat tenggat waktu pembayaran (24 jam setelah pesanan dibuat)
  function formatDeadline(isoString) {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const base = isoString ? new Date(isoString) : new Date();
    const due = new Date(base.getTime() + 24 * 60 * 60 * 1000);
    const hh = String(due.getHours()).padStart(2, '0');
    const mm = String(due.getMinutes()).padStart(2, '0');
    return 'Bayar sebelum ' + days[due.getDay()] + ', ' + due.getDate() + ' ' + months[due.getMonth()] + ' pukul ' + hh + '.' + mm;
  }

  // Memperbarui tampilan halaman saat pembayaran sudah dikonfirmasi
  function setConfirmedUI() {
    if (badgeEl) badgeEl.classList.add('is-confirmed');
    if (titleEl) titleEl.textContent = 'Pembayaran dikonfirmasi. Menunggu verifikasi.';
    if (paidBtn) {
      paidBtn.disabled = true;
      paidBtn.textContent = 'Sudah dikonfirmasi ✓';
    }
  }

  // Mencari pesanan aktif dari parameter URL ?order=, atau fallback ke pesanan terbaru
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('order');
  const orders = getOrders();
  let activeOrder = null;

  if (requestedId) {
    activeOrder = orders.find(function (o) { return o && o.id === requestedId; }) || null;
  }
  if (!activeOrder && orders.length) {
    activeOrder = orders[0];
  }

  let copyValue = '1234567890';

  // Mengisi rincian kode pesanan, tenggat waktu, rekening tujuan, dan total tagihan
  if (activeOrder) {
    const payInfo = PAYMENT_INFO[activeOrder.paymentValue] || PAYMENT_INFO.bca;
    const formattedTotal = store.formatRupiah(activeOrder.total);
    copyValue = payInfo.copyValue;

    if (eyebrowEl) eyebrowEl.textContent = 'KONFIRMASI PESANAN · ' + activeOrder.id;
    if (deadlineEl) deadlineEl.textContent = formatDeadline(activeOrder.createdAt);
    if (methodEl) methodEl.textContent = activeOrder.payment || payInfo.method;
    if (accountEl) accountEl.textContent = payInfo.account;
    if (holderEl) holderEl.textContent = payInfo.holder;
    if (totalEl) totalEl.textContent = formattedTotal;
    if (stepTotalEl) stepTotalEl.textContent = formattedTotal;

    if (activeOrder.status === 'Menunggu verifikasi admin' || activeOrder.status === 'Menunggu verifikasi') {
      setConfirmedUI();
    }
    if (historyBtn) {
      historyBtn.href = 'status-pesanan.html?order=' + encodeURIComponent(activeOrder.id);
    }
  } else if (historyBtn) {
    historyBtn.href = 'status-pesanan.html';
  }

  // Tombol salin nomor rekening/NMID menggunakan Clipboard API dengan fallback execCommand
  let copyTimer = null;
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      const done = function () {
        copyBtn.classList.add('is-copied');
        copyBtn.textContent = 'Tersalin ✓';
        store.showToast('Nomor tujuan disalin.', false);
        if (copyTimer) clearTimeout(copyTimer);
        copyTimer = setTimeout(function () {
          copyBtn.classList.remove('is-copied');
          copyBtn.textContent = 'Salin';
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(copyValue).then(done).catch(function () {
          done();
        });
      } else {
        const temp = document.createElement('input');
        temp.value = copyValue;
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
        } catch (err) {
          // Ignore clipboard fallback errors
        }
        document.body.removeChild(temp);
        done();
      }
    });
  }

  // Tombol "Saya sudah bayar": perbarui status ke "Menunggu verifikasi" lalu buka halaman status pesanan
  if (paidBtn) {
    paidBtn.addEventListener('click', function () {
      if (paidBtn.disabled) return;
      const nowIso = new Date().toISOString();
          if (activeOrder) {
        const list = getOrders();
        const found = list.find(function (o) { return o && o.id === activeOrder.id; });
        if (found) {
          found.status = 'Menunggu verifikasi';
          found.stepIndex = 1;
          found.confirmedAt = nowIso;
          if (!Array.isArray(found.history)) {
            found.history = [{ step: 0, label: 'Menunggu pembayaran', time: found.createdAt || nowIso }];
          }
          if (!found.history.some(function (h) { return h.step === 1; })) {
            found.history.push({ step: 1, label: 'Menunggu verifikasi', time: nowIso });
          }
          saveOrders(list);
        }
        window.location.href = 'status-pesanan.html?order=' + encodeURIComponent(activeOrder.id) + '&paid=1';
      } else {
        window.location.href = 'status-pesanan.html?paid=1';
      }
    });
  }
})();
