(function () {
  const store = window.FrayoCart;
  if (!store) return;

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

  function renderLook(index) {
    const totalSlides = looks.length;
    activeIndex = (index + totalSlides) % totalSlides;
    const prevIndex = (activeIndex - 1 + totalSlides) % totalSlides;
    const nextIndex = (activeIndex + 1) % totalSlides;
    const look = looks[activeIndex];

    // Smooth coverflow position classes
    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === activeIndex);
      slide.classList.toggle('is-prev', i === prevIndex);
      slide.classList.toggle('is-next', i === nextIndex);
      slide.setAttribute('aria-hidden', i === activeIndex ? 'false' : 'true');
    });

    if (labelEl) labelEl.textContent = look.label;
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
            '<a href="detail-produk.html?id=' + product.slug + '" class="look-item-thumb">' +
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

  // Click side peek photo to slide directly to it
  slides.forEach(function (slide, i) {
    slide.addEventListener('click', function () {
      if (i !== activeIndex) renderLook(i);
    });
  });

  // Add individual item to cart
  if (listEl) {
    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-add-slug]');
      if (!btn) return;
      store.addItem(btn.dataset.addSlug, btn.dataset.addSize || 'M', 1);
    });
  }

  // Add all 3 items to cart
  if (addAllBtn) {
    addAllBtn.addEventListener('click', function () {
      const look = looks[activeIndex];
      look.items.forEach(function (entry) {
        store.addItem(entry.slug, entry.size, 1, { silent: true });
      });
      store.showToast(look.items.length + ' produk dari ' + look.label + ' ditambahkan ke keranjang.', true);
    });
  }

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

  // Keyboard arrow navigation when focused inside #lookbook
  section.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      renderLook(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      renderLook(activeIndex + 1);
    }
  });

  // Touch swipe support on carousel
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

  renderLook(0);

  // =========================================================================
  // Interactive Hero — The Garment Rail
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

    function getMetrics() {
      const stageW = stage.clientWidth || 1200;
      const step = Math.max(24, Math.min(54, (stageW - 140) / count));
      const spread = Math.max(46, Math.min(118, stageW * 0.095));
      return { step: step, spread: spread };
    }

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

    function setActive(index) {
      if (leaveTimer) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (activeIndex === index) return;
      activeIndex = index;
      applyLayout(true);
    }

    garments.forEach(function (el, i) {
      el.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
          setActive(i);
        }
      });

      el.addEventListener('focus', function () {
        setActive(i);
      });

      // Touch devices: first tap opens garment, second tap navigates to detail page
      el.addEventListener('click', function (e) {
        const isTouch = window.matchMedia && window.matchMedia('(hover: none)').matches;
        if (isTouch && activeIndex !== i) {
          e.preventDefault();
          setActive(i);
        }
      });
    });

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

    window.addEventListener('resize', function () {
      applyLayout(false);
    });

    applyLayout(false);
  })();
})();
