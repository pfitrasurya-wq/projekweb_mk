/* ==========================================================================
   FRAYO — Interaktivitas Halaman Beranda (user/js/index.js)
   Mengatur dua fitur interaktif utama pada halaman Beranda:
   1. Carousel Lookbook "Try the Look" (efek coverflow & tambah paket ke keranjang)
   2. Hero "The Garment Rail" (rak 13 pakaian geser, ayun hanger, dan flip 3D)
   ========================================================================== */
(function () {
  const store = window.FrayoCart;
  if (!store) return;

  // Data 3 paket padu padan pakaian pada section Try the Look
  const looks = [
    {
      label: 'LOOK 01 — OFF DUTY',
      counter: '01 / 03',
      items: [
        { slug: 'heavyweight-hoodie-hitam', size: 'M' },
        { slug: 'boxy-tee-hitam', size: 'M' },
        { slug: 'buffalo-check-flannel-merah', size: 'M' }
      ]
    },
    {
      label: 'LOOK 02 — WEEKEND EASE',
      counter: '02 / 03',
      items: [
        { slug: 'heavyweight-hoodie-forest', size: 'M' },
        { slug: 'boxy-tee-krem', size: 'M' },
        { slug: 'field-flannel-olive', size: 'M' }
      ]
    },
    {
      label: 'LOOK 03 — STUDIO LAYER',
      counter: '03 / 03',
      items: [
        { slug: 'workwear-flannel-earth', size: 'M' },
        { slug: 'loopback-hoodie-heather', size: 'M' },
        { slug: 'pique-polo-navy', size: 'M' }
      ]
    }
  ];

  // Referensi elemen DOM untuk section carousel Lookbook
  const section = document.getElementById('lookbook');
  if (!section) return;

  const carouselEl = document.getElementById('lookbook-carousel');
  const slides = section.querySelectorAll('.look-slide');
  const labelEl = section.querySelector('.lookbook-label');
  const counterEl = section.querySelector('.lookbook-counter');
  const dots = section.querySelectorAll('.look-dot');
  const prevBtn = document.getElementById('lookbook-prev');
  const nextBtn = document.getElementById('lookbook-next');
  const listEl = section.querySelector('.look-item-list');
  const summaryCountEl = section.querySelector('.summary-sub');
  const summaryPriceEl = section.querySelector('.summary-price');
  const addAllBtn = section.querySelector('.lookbook-summary .btn-primary');

  const PLUS_SVG =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
    '<path d="M8 3.5V12.5M3.5 8H12.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
    '</svg>';

  let activeIndex = 0;

  // Merender slide look aktif, efek posisi coverflow, daftar 3 item, dan total harga paket
  function renderLook(index) {
    const totalSlides = looks.length;
    activeIndex = (index + totalSlides) % totalSlides;
    const prevIndex = (activeIndex - 1 + totalSlides) % totalSlides;
    const nextIndex = (activeIndex + 1) % totalSlides;
    const look = looks[activeIndex];

    // Atur kelas posisi coverflow (aktif, sebelumnya, berikutnya)
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === activeIndex);
      slide.classList.toggle('is-prev', i === prevIndex);
      slide.classList.toggle('is-next', i === nextIndex);
      slide.setAttribute('aria-hidden', i === activeIndex ? 'false' : 'true');
    });

    if (labelEl) labelEl.textContent = look.label;
    // Perbarui teks label, counter, dan status aktif indikator titik (dots)
    if (counterEl) counterEl.textContent = look.counter;

    dots.forEach(function (dot, i) {
      const selected = i === activeIndex;
      dot.classList.toggle('is-active', selected);
      dot.setAttribute('aria-selected', selected ? 'true' : 'false');
    });

    let total = 0;
    if (listEl) {
      listEl.innerHTML = look.items.map(function (entry) {
        const product = store.CATALOG[entry.slug];
        if (!product) return '';
        total += product.priceNumber;
        return (
          '<li class="look-item">' +
            '<a href="' + (store.PAGE_PREFIX || '') + 'detail-produk.html?id=' + product.slug + '" class="look-item-thumb">' +
              '<img src="' + product.image + '" alt="' + product.name + ' warna ' + product.color + '">' +
            '</a>' +
            '<div class="look-item-meta">' +
              '<span class="look-item-color">' + product.color + '</span>' +
              '<p class="look-item-name">' + product.name + '</p>' +
              '<p class="look-item-price">' + product.priceFormatted + ' &middot; ' + entry.size + '</p>' +
            '</div>' +
            '<button type="button" class="circle-btn circle-btn--sm" data-add-slug="' + product.slug + '" data-add-size="' + entry.size + '" aria-label="Tambah ' + product.name + ' ke keranjang">' +
              PLUS_SVG +
            '</button>' +
          '</li>'
        );
      }).join('');
    }

    if (summaryCountEl) summaryCountEl.textContent = 'Paket ' + look.items.length + ' item';
    if (summaryPriceEl) summaryPriceEl.textContent = store.formatRupiah(total);
  }

  // Klik foto look di sisi kiri/kanan untuk langsung menggeser ke slide tersebut
  slides.forEach(function (slide, i) {
    slide.addEventListener('click', function () {
      if (i !== activeIndex) renderLook(i);
    });
  });

  // Menambahkan satu produk pilihan dari daftar look ke keranjang
  if (listEl) {
    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-add-slug]');
      if (!btn) return;
      store.addItem(btn.dataset.addSlug, btn.dataset.addSize || 'M', 1);
    });
  }

  // Menambahkan seluruh 3 produk pada look yang sedang aktif sekaligus
  if (addAllBtn) {
    addAllBtn.addEventListener('click', function () {
      const look = looks[activeIndex];
      look.items.forEach(function (entry) {
        store.addItem(entry.slug, entry.size, 1, { silent: true });
      });
      store.showToast(look.items.length + ' produk dari ' + look.label + ' ditambahkan ke keranjang.', true);
    });
  }

  // Navigasi Lookbook melalui tombol titik indikator (dots) dan panah kiri/kanan
  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () {
      renderLook(i);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      renderLook(activeIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      renderLook(activeIndex + 1);
    });
  }

  // Navigasi keyboard dengan tombol panah kiri/kanan saat fokus di area lookbook
  section.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      renderLook(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      renderLook(activeIndex + 1);
    }
  });

  // Dukungan gestur geser (swipe) pada layar sentuh di area carousel
  if (carouselEl) {
    let touchStartX = null;
    carouselEl.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    carouselEl.addEventListener('touchend', function (e) {
      if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) {
        renderLook(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }, { passive: true });
  }

  // Render awal Lookbook pada slide pertama
  renderLook(0);

  // =========================================================================
  // Hero Interaktif — The Garment Rail (Rak 13 Pakaian)
  // =========================================================================
  (function initGarmentRail() {
    const stage = document.getElementById('hero-rail-stage');
    const rail = document.getElementById('garment-rail');
    if (!stage || !rail) return;

    const garments = Array.from(rail.querySelectorAll('.rail-garment'));
    if (!garments.length) return;

    const captionEl = document.getElementById('rail-caption');
    const captionColorEl = document.getElementById('rail-caption-color');
    const captionDetailEl = document.getElementById('rail-caption-detail');

    const count = garments.length;
    const mid = (count - 1) / 2;

    let activeIndex = null;
    let leaveTimer = null;
    let swayTimer = null;
    let isEntering = false;
    let entranceRafId = null;
    let entranceStartTimer = null;

    function cancelEntrance() {
      if (entranceStartTimer !== null) {
        clearTimeout(entranceStartTimer);
        entranceStartTimer = null;
      }
      if (entranceRafId !== null) {
        cancelAnimationFrame(entranceRafId);
        entranceRafId = null;
      }
      isEntering = false;
      rail.classList.remove('is-entering');
    }

    // Menghitung jarak antar-hanger (step) dan ruang buka (spread) sesuai lebar layar
    function getMetrics() {
      const stageW = stage.clientWidth || 1200;
      const step = Math.max(24, Math.min(54, (stageW - 140) / count));
      const spread = Math.max(46, Math.min(118, stageW * 0.095));
      return { step: step, spread: spread };
    }

    // Mengatur posisi geser horizontal (--x), ayunan hanger (--sway), z-index, dan caption
    function applyLayout(triggerSway) {
      const metrics = getMetrics();

      garments.forEach(function (el, i) {
        let x = (i - mid) * metrics.step;
        let sway = 0;

        if (activeIndex !== null) {
          if (i < activeIndex) {
            x -= metrics.spread;
            if (triggerSway) sway = -1.4;
          } else if (i > activeIndex) {
            x += metrics.spread;
            if (triggerSway) sway = 1.4;
          }
        }

        el.style.setProperty('--x', x.toFixed(1) + 'px');
        el.style.setProperty('--sway', sway.toFixed(2) + 'deg');
        el.style.zIndex = (i === activeIndex) ? '30' : String(i + 2);
        el.classList.toggle('is-open', i === activeIndex);
      });

      if (triggerSway) {
        if (swayTimer) clearTimeout(swayTimer);
        swayTimer = setTimeout(function () {
          garments.forEach(function (el) {
            el.style.setProperty('--sway', '0deg');
          });
        }, 240);
      }

      if (captionEl && captionColorEl && captionDetailEl) {
        if (activeIndex !== null) {
          const item = garments[activeIndex];
          captionColorEl.textContent = item.dataset.color || '';
          captionDetailEl.textContent = item.dataset.detail || '';
          captionEl.classList.add('is-visible');
        } else {
          captionEl.classList.remove('is-visible');
        }
      }
    }

    // Mengaktifkan satu pakaian untuk dibuka sambil membatalkan timer penutupan
    function setActive(index) {
      if (isEntering) {
        cancelEntrance();
      }
      if (leaveTimer) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (activeIndex === index) return;
      activeIndex = index;
      applyLayout(true);
    }

    // Event hover (mouse/pen), fokus keyboard, dan dua-ketuk (tap) untuk perangkat sentuh
    garments.forEach(function (el, i) {
      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          setActive(i);
        }
      });

      el.addEventListener('focus', function () {
        setActive(i);
      });

      // Perangkat sentuh: ketuk pertama membuka pakaian, ketuk kedua membuka halaman detail
      el.addEventListener('click', function (e) {
        const isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;
        if (isTouch && activeIndex !== i) {
          e.preventDefault();
          setActive(i);
        }
      });
    });

    // Tutup kembali pakaian dengan jeda singkat (debounce) saat kursor meninggalkan area rak
    stage.addEventListener('pointerleave', function (e) {
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        if (leaveTimer) clearTimeout(leaveTimer);
        leaveTimer = setTimeout(function () {
          activeIndex = null;
          applyLayout(false);
        }, 90);
      }
    });

    stage.addEventListener('focusout', function () {
      setTimeout(function () {
        if (!stage.contains(document.activeElement)) {
          activeIndex = null;
          applyLayout(false);
        }
      }, 20);
    });

    // Hitung ulang tata letak rak ketika ukuran layar berubah
    window.addEventListener('resize', function () {
      if (!isEntering) {
        applyLayout(false);
      }
    });

    function runEntranceAnimation() {
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) {
        applyLayout(false);
        return;
      }

      const STAGGER_MS = 55;
      const SLIDE_MS = 850;
      const TOTAL_ITEM_MS = 1200;

      const stageW = stage.clientWidth || window.innerWidth || 1200;
      const initialStartX = -(stageW / 2 + 240);

      isEntering = true;
      rail.classList.add('is-entering');

      garments.forEach(function (el, i) {
        el.style.setProperty('--x', initialStartX.toFixed(1) + 'px');
        el.style.setProperty('--sway', '6.50deg');
        el.style.zIndex = String(i + 2);
        el.classList.remove('is-open');
      });

      let startTime = null;

      function tick(now) {
        if (!isEntering) return;
        if (startTime === null) startTime = now;

        const metrics = getMetrics();
        const curStageW = stage.clientWidth || window.innerWidth || 1200;
        const curStartX = -(curStageW / 2 + 240);
        let allDone = true;

        garments.forEach(function (el, i) {
          const order = (count - 1) - i;
          const elapsed = (now - startTime) - order * STAGGER_MS;
          let x = curStartX;
          let sway = 6.5;

          if (elapsed <= 0) {
            allDone = false;
          } else {
            const u = Math.min(1, elapsed / SLIDE_MS);
            const eased = 1 - Math.pow(1 - u, 4);
            const targetX = (i - mid) * metrics.step;
            x = curStartX + (targetX - curStartX) * eased;

            const p = Math.min(1, elapsed / TOTAL_ITEM_MS);
            sway = p >= 1 ? 0 : 6.5 * Math.pow(1 - p, 1.35) * Math.cos(p * Math.PI * 2);
            if (p < 1) allDone = false;
          }

          el.style.setProperty('--x', x.toFixed(1) + 'px');
          el.style.setProperty('--sway', sway.toFixed(2) + 'deg');
        });

        if (!allDone) {
          entranceRafId = requestAnimationFrame(tick);
        } else {
          cancelEntrance();
          applyLayout(false);
        }
      }

      entranceStartTimer = setTimeout(function () {
        entranceStartTimer = null;
        if (isEntering) {
          entranceRafId = requestAnimationFrame(tick);
        }
      }, 80);
    }

    runEntranceAnimation();
  })();
})();
