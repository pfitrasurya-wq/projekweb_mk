/* ==========================================================================
   FRAYO — Store Keranjang Belanja Global (user/js/cart-store.js)
   Mengelola data katalog 15 produk, penyimpanan localStorage keranjang,
   sinkronisasi badge ikon keranjang lintas tab, dan notifikasi toast global.
   Diekspor ke objek global: window.FrayoCart
   ========================================================================== */
(function () {
  // Menentukan prefix path relatif berdasarkan lokasi halaman saat ini
  // (di dalam folder /user/html/ atau langsung di root proyek seperti index.html)
  const IN_USER_HTML = /\/user\/html\//i.test(window.location.pathname.replace(/\\/g, '/'));
  const ASSET_PREFIX = IN_USER_HTML ? '../../' : '';
  const PAGE_PREFIX = IN_USER_HTML ? '' : 'user/html/';

  // Kunci penyimpanan keranjang di localStorage & estimasi ongkos kirim default
  const STORAGE_KEY = 'frayo_cart_v1';
  const SHIPPING_ESTIMATE = 15000;

  // Data master 15 produk FRAYO beserta harga, kategori, warna, foto, dan detail bahan
  const CATALOG = {
    'pique-polo-navy': {
      slug: 'pique-polo-navy',
      name: 'Pique Polo',
      category: 'POLO',
      categorySlug: 'polo',
      color: 'NAVY',
      priceNumber: 179000,
      priceFormatted: 'Rp 179.000',
      rating: 0,
      isNew: true,
      defaultOrder: 1,
      desc: 'Polo pique katun bernapas dengan kerah rapi warna navy.',
      image: ASSET_PREFIX + 'assets/images/pique-polo-navy.jpg',
      material: 'Katun pique 220 gsm dengan struktur berpori yang tetap sejuk dipakai seharian.',
      care: 'Cuci dengan air dingin, balik saat menjemur, setrika suhu sedang.'
    },
    'loopback-hoodie-heather': {
      slug: 'loopback-hoodie-heather',
      name: 'Loopback Hoodie',
      category: 'HOODIE / SWEATER',
      categorySlug: 'hoodie',
      color: 'HEATHER',
      priceNumber: 319000,
      priceFormatted: 'Rp 319.000',
      rating: 4.5,
      isNew: true,
      defaultOrder: 2,
      desc: 'Hoodie loopback abu-abu heather yang adem.',
      image: ASSET_PREFIX + 'assets/images/loopback-hoodie-heather.jpg',
      detailImage: ASSET_PREFIX + 'assets/images/loopback-hoodie-heather-detail.jpg',
      closeup: ASSET_PREFIX + 'assets/images/loopback-hoodie-heather-closeup.jpg',
      material: 'Loopback terry 320 gsm, 100% katun. Tidak berbulu di dalam, nyaman untuk iklim tropis.',
      care: 'Cuci dengan air dingin, jangan diputihkan, setrika suhu rendah dari sisi dalam.'
    },
    'boxy-tee-krem': {
      slug: 'boxy-tee-krem',
      name: 'Boxy Tee',
      category: 'KAOS',
      categorySlug: 'kaos',
      color: 'KREM',
      priceNumber: 129000,
      priceFormatted: 'Rp 129.000',
      rating: 0,
      isNew: true,
      defaultOrder: 3,
      desc: 'Kaos potongan boxy berbahan katun tebal warna krem.',
      image: ASSET_PREFIX + 'assets/images/boxy-tee-krem.jpg',
      material: 'Katun combed 240 gsm heavyweight dengan kerah rib tebal yang tidak mudah melar.',
      care: 'Cuci dengan air dingin, jemur mendatar agar siluet bahu tetap rapi.'
    },
    'boxy-tee-forest': {
      slug: 'boxy-tee-forest',
      name: 'Boxy Tee',
      category: 'KAOS',
      categorySlug: 'kaos',
      color: 'FOREST',
      priceNumber: 129000,
      priceFormatted: 'Rp 129.000',
      rating: 0,
      isNew: true,
      defaultOrder: 4,
      desc: 'Kaos potongan boxy warna hijau forest yang tenang.',
      image: ASSET_PREFIX + 'assets/images/boxy-tee-forest.jpg',
      material: 'Katun combed 240 gsm heavyweight dengan kerah rib tebal yang tidak mudah melar.',
      care: 'Cuci dengan air dingin, hindari pengering panas untuk menjaga kepekatan warna.'
    },
    'heavyweight-hoodie-forest': {
      slug: 'heavyweight-hoodie-forest',
      name: 'Heavyweight Hoodie',
      category: 'HOODIE / SWEATER',
      categorySlug: 'hoodie',
      color: 'FOREST',
      priceNumber: 349000,
      priceFormatted: 'Rp 349.000',
      rating: 0,
      isNew: true,
      defaultOrder: 5,
      desc: 'Hoodie fleece tebal warna forest dengan siluet oversized rapi.',
      image: ASSET_PREFIX + 'assets/images/heavyweight-hoodie-forest.jpg',
      material: 'Fleece katun 330 gsm yang kokoh di luar dan lembut di bagian dalam.',
      care: 'Balik hoodie sebelum dicuci, gunakan air dingin, jemur mendatar tanpa mesin pengering.'
    },
    'pique-polo-krem': {
      slug: 'pique-polo-krem',
      name: 'Pique Polo',
      category: 'POLO',
      categorySlug: 'polo',
      color: 'KREM',
      priceNumber: 179000,
      priceFormatted: 'Rp 179.000',
      rating: 0,
      isNew: false,
      defaultOrder: 6,
      desc: 'Polo pique katun warna krem netral yang mudah dipadukan.',
      image: ASSET_PREFIX + 'assets/images/pique-polo-krem.jpg',
      material: 'Katun pique 220 gsm dengan struktur berpori yang tetap sejuk dipakai seharian.',
      care: 'Cuci terpisah dari warna gelap, jangan gunakan pemutih, setrika suhu sedang.'
    },
    'heavyweight-hoodie-navy': {
      slug: 'heavyweight-hoodie-navy',
      name: 'Heavyweight Hoodie',
      category: 'HOODIE / SWEATER',
      categorySlug: 'hoodie',
      color: 'NAVY',
      priceNumber: 349000,
      priceFormatted: 'Rp 349.000',
      rating: 0,
      isNew: false,
      defaultOrder: 7,
      desc: 'Hoodie fleece tebal warna navy klasik untuk pemakaian harian.',
      image: ASSET_PREFIX + 'assets/images/heavyweight-hoodie-navy.jpg',
      material: 'Fleece katun 330 gsm yang kokoh di luar dan lembut di bagian dalam.',
      care: 'Balik hoodie sebelum dicuci, gunakan air dingin, simpan dengan cara dilipat.'
    },
    'workwear-flannel-earth': {
      slug: 'workwear-flannel-earth',
      name: 'Workwear Flannel',
      category: 'KEMEJA',
      categorySlug: 'kemeja',
      color: 'EARTH',
      priceNumber: 259000,
      priceFormatted: 'Rp 259.000',
      rating: 0,
      isNew: false,
      defaultOrder: 8,
      desc: 'Kemeja flanel kotak-kotak bernuansa earth dengan saku dada.',
      image: ASSET_PREFIX + 'assets/images/workwear-flannel-earth.jpg',
      material: 'Katun flanel sikat 210 gsm yang lembut dan cukup berstruktur sebagai outer.',
      care: 'Cuci dengan air dingin, kancingkan saat menjemur agar bentuk kerah tetap tegak.'
    },
    'heavyweight-hoodie-bone': {
      slug: 'heavyweight-hoodie-bone',
      name: 'Heavyweight Hoodie',
      category: 'HOODIE / SWEATER',
      categorySlug: 'hoodie',
      color: 'BONE',
      priceNumber: 349000,
      priceFormatted: 'Rp 349.000',
      rating: 0,
      isNew: false,
      defaultOrder: 9,
      desc: 'Hoodie fleece tebal warna bone netral yang hangat.',
      image: ASSET_PREFIX + 'assets/images/heavyweight-hoodie-bone.jpg',
      material: 'Fleece katun 330 gsm yang kokoh di luar dan lembut di bagian dalam.',
      care: 'Cuci terpisah dari pakaian berwarna gelap, gunakan deterjen cair tanpa pemutih.'
    },
    'field-flannel-olive': {
      slug: 'field-flannel-olive',
      name: 'Field Flannel',
      category: 'KEMEJA',
      categorySlug: 'kemeja',
      color: 'OLIVE',
      priceNumber: 249000,
      priceFormatted: 'Rp 249.000',
      rating: 0,
      isNew: false,
      defaultOrder: 10,
      desc: 'Kemeja flanel motif gelap warna olive untuk layering harian.',
      image: ASSET_PREFIX + 'assets/images/field-flannel-olive.jpg',
      material: 'Katun flanel sikat 200 gsm, adem untuk cuaca tropis dan tidak mudah kusut.',
      care: 'Cuci dengan air dingin, hindari pemutih, setrika suhu sedang.'
    },
    'overshirt-flannel-kobalt': {
      slug: 'overshirt-flannel-kobalt',
      name: 'Overshirt Flannel',
      category: 'KEMEJA',
      categorySlug: 'kemeja',
      color: 'KOBALT',
      priceNumber: 249000,
      priceFormatted: 'Rp 249.000',
      rating: 0,
      isNew: false,
      defaultOrder: 11,
      desc: 'Overshirt flanel biru kobalt yang serbaguna dipakai terbuka.',
      image: ASSET_PREFIX + 'assets/images/overshirt-flannel-kobalt.jpg',
      material: 'Katun flanel sikat 210 gsm dengan potongan santai untuk lapisan luar.',
      care: 'Cuci dengan air dingin, jemur di tempat teduh untuk menjaga warna biru tetap tajam.'
    },
    'boxy-tee-navy': {
      slug: 'boxy-tee-navy',
      name: 'Boxy Tee',
      category: 'KAOS',
      categorySlug: 'kaos',
      color: 'NAVY',
      priceNumber: 129000,
      priceFormatted: 'Rp 129.000',
      rating: 0,
      isNew: false,
      defaultOrder: 12,
      desc: 'Kaos harian boxy warna navy pekat berpotongan rileks.',
      image: ASSET_PREFIX + 'assets/images/boxy-tee-navy.jpg',
      material: 'Katun combed 240 gsm heavyweight dengan kerah rib tebal yang tidak mudah melar.',
      care: 'Cuci terbalik dengan air dingin, setrika suhu sedang dari sisi dalam.'
    },
    'boxy-tee-hitam': {
      slug: 'boxy-tee-hitam',
      name: 'Boxy Tee',
      category: 'KAOS',
      categorySlug: 'kaos',
      color: 'HITAM',
      priceNumber: 129000,
      priceFormatted: 'Rp 129.000',
      rating: 5.0,
      isNew: false,
      defaultOrder: 13,
      desc: 'Kaos esensial boxy warna hitam pekat yang tahan cuci.',
      image: ASSET_PREFIX + 'assets/images/boxy-tee-hitam.jpg',
      material: 'Katun combed 240 gsm heavyweight dengan kerah rib tebal yang tidak mudah melar.',
      care: 'Cuci terbalik dengan air dingin, hindari sinar matahari langsung saat menjemur.'
    },
    'buffalo-check-flannel-merah': {
      slug: 'buffalo-check-flannel-merah',
      name: 'Buffalo Check Flannel',
      category: 'KEMEJA',
      categorySlug: 'kemeja',
      color: 'MERAH',
      priceNumber: 249000,
      priceFormatted: 'Rp 249.000',
      rating: 4.0,
      isNew: false,
      defaultOrder: 14,
      desc: 'Kemeja flanel motif buffalo check merah hitam yang ikonik.',
      image: ASSET_PREFIX + 'assets/images/buffalo-check-flannel-merah.jpg',
      material: 'Katun flanel sikat 210 gsm dengan kancing doff dan saku dada berpenutup.',
      care: 'Cuci terpisah pada pencucian pertama dengan air dingin, setrika suhu sedang.'
    },
    'heavyweight-hoodie-hitam': {
      slug: 'heavyweight-hoodie-hitam',
      name: 'Heavyweight Hoodie',
      category: 'HOODIE / SWEATER',
      categorySlug: 'hoodie',
      color: 'HITAM',
      priceNumber: 349000,
      priceFormatted: 'Rp 349.000',
      rating: 4.5,
      isNew: false,
      defaultOrder: 15,
      desc: 'Hoodie fleece tebal warna hitam pekat dengan jahitan ganda.',
      image: ASSET_PREFIX + 'assets/images/heavyweight-hoodie-hitam.jpg',
      material: 'Fleece katun 330 gsm yang kokoh di luar dan lembut di bagian dalam.',
      care: 'Balik hoodie sebelum dicuci, gunakan air dingin, hindari sinar matahari langsung.'
    }
  };

  // Mengubah angka menjadi format mata uang Rupiah (contoh: 179000 -> "Rp 179.000")
  function formatRupiah(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  // Mengambil daftar item valid dari localStorage (membuang data rusak/tidak ada di katalog)
  function getItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (item) {
        return item && CATALOG[item.slug] && item.size && Number(item.qty) > 0;
      });
    } catch (err) {
      return [];
    }
  }

  // Menyimpan daftar item ke localStorage lalu memperbarui badge keranjang di header
  function saveItems(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // Ignore storage quota errors
    }
    syncBadges();
  }

  // Menghitung total kuantitas seluruh barang di keranjang
  function getCount() {
    return getItems().reduce(function (sum, item) {
      return sum + Number(item.qty || 0);
    }, 0);
  }

  // Menghitung subtotal harga seluruh barang di keranjang (sebelum ongkir)
  function getSubtotal() {
    return getItems().reduce(function (sum, item) {
      const product = CATALOG[item.slug];
      return sum + (product ? product.priceNumber * Number(item.qty || 0) : 0);
    }, 0);
  }

  // Memperbarui angka pada badge keranjang dan atribut aria-label tombol keranjang
  function syncBadges() {
    const total = getCount();
    document.querySelectorAll('.cart-badge').forEach(function (badge) {
      badge.textContent = String(total);
    });
    document.querySelectorAll('.cart-btn').forEach(function (btn) {
      btn.setAttribute('aria-label', 'Keranjang belanja, ' + total + ' item');
    });
  }

  let toastTimer = null;

  // Menampilkan notifikasi toast singkat di pojok bawah dengan tautan opsional ke keranjang
  function showToast(message, showCartLink) {
    let toast = document.getElementById('frayo-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'frayo-toast';
      toast.className = 'frayo-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = '';
    const msgSpan = document.createElement('span');
    msgSpan.textContent = message;
    toast.appendChild(msgSpan);

    if (showCartLink !== false) {
      const link = document.createElement('a');
      link.href = PAGE_PREFIX + 'keranjang.html';
      link.className = 'frayo-toast-link';
      link.textContent = 'Lihat keranjang';
      toast.appendChild(link);
    }

    requestAnimationFrame(function () {
      toast.classList.add('is-visible');
    });

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3200);
  }

  // Menambahkan produk (berdasarkan slug & ukuran) ke keranjang; menambah qty jika sudah ada
  function addItem(slug, size, qty, opts) {
    const product = CATALOG[slug];
    if (!product) return false;
    const chosenSize = size || 'M';
    const addQty = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));

    const items = getItems();
    const existing = items.find(function (item) {
      return item.slug === slug && item.size === chosenSize;
    });

    if (existing) {
      existing.qty = Math.min(99, Number(existing.qty) + addQty);
    } else {
      items.push({ slug: slug, size: chosenSize, qty: addQty });
    }

    saveItems(items);

    if (!opts || opts.silent !== true) {
      showToast(product.name + ' (' + chosenSize + ') ditambahkan ke keranjang.', true);
    }
    return true;
  }

  // Mengubah jumlah barang tertentu; menghapus item otomatis jika qty <= 0
  function updateQty(slug, size, nextQty) {
    const items = getItems();
    const target = items.find(function (item) {
      return item.slug === slug && item.size === size;
    });
    if (!target) return;

    const clamped = parseInt(nextQty, 10);
    if (isNaN(clamped) || clamped <= 0) {
      removeItem(slug, size);
      return;
    }

    target.qty = Math.min(99, clamped);
    saveItems(items);
  }

  // Menghapus satu item produk berdasarkan kombinasi slug dan ukuran
  function removeItem(slug, size) {
    const items = getItems().filter(function (item) {
      return !(item.slug === slug && item.size === size);
    });
    saveItems(items);
  }

  // Mengosongkan seluruh isi keranjang belanja
  function clear() {
    saveItems([]);
  }

  // Mengekspor API keranjang dan katalog ke scope global agar dipakai halaman lain
  window.FrayoCart = {
    ASSET_PREFIX: ASSET_PREFIX,
    PAGE_PREFIX: PAGE_PREFIX,
    CATALOG: CATALOG,
    SHIPPING_ESTIMATE: SHIPPING_ESTIMATE,
    formatRupiah: formatRupiah,
    getItems: getItems,
    saveItems: saveItems,
    getCount: getCount,
    getSubtotal: getSubtotal,
    addItem: addItem,
    updateQty: updateQty,
    removeItem: removeItem,
    clear: clear,
    syncBadges: syncBadges,
    showToast: showToast
  };

  // Sinkronisasi awal badge dan dengarkan perubahan keranjang dari tab browser lain
  syncBadges();
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) syncBadges();
  });
})();
