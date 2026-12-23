/* ==========================================================================
   FRAYO — Halaman Login Multi-Peran (user/js/login.js)
   Mengatur pergantian peran Pembeli dan Admin (sinkron dengan URL hash),
   informasi kredensial demo, serta tombol pengisian akun demo otomatis.
   ========================================================================== */
(function () {
  // Konfigurasi teks, kredensial demo, dan tautan perpindahan tiap peran akun
  const roles = {
    pembeli: {
      eyebrow: 'LOGIN PEMBELI',
      email: 'demo@frayo.id',
      pass: 'demo123',
      helperPrompt: 'Pemilik toko? ',
      helperLink: 'Login admin',
      helperHash: '#admin',
      nextRole: 'admin'
    },
    admin: {
      eyebrow: 'LOGIN ADMIN',
      email: 'admin@frayo.id',
      pass: 'admin123',
      helperPrompt: 'Pembeli biasa? ',
      helperLink: 'Login pembeli',
      helperHash: '#pembeli',
      nextRole: 'pembeli'
    }
  };

  let activeRole = 'pembeli';

  const eyebrowEl = document.getElementById('auth-eyebrow');
  const demoEmailEl = document.getElementById('demo-email');
  const demoPassEl = document.getElementById('demo-pass');
  const helperEl = document.getElementById('role-helper');
  const emailInput = document.getElementById('login-email');
  const passInput = document.getElementById('login-password');
  const submitBtn = document.getElementById('login-submit');
  const demoBtn = document.getElementById('demo-fill-btn');
  const tabs = document.querySelectorAll('.role-tab');

  if (!eyebrowEl || !demoEmailEl || !demoPassEl || !helperEl || !emailInput || !passInput || !submitBtn || !demoBtn) {
    return;
  }

  // Mengganti tampilan formulir dan kredensial demo sesuai peran aktif (pembeli/admin)
  function setRole(role) {
    if (!roles[role]) return;
    activeRole = role;
    const cfg = roles[role];

      tabs.forEach(function (tab) {
      const selected = tab.dataset.role === role;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
    });

    eyebrowEl.textContent = cfg.eyebrow;
    demoEmailEl.textContent = cfg.email;
    demoPassEl.textContent = cfg.pass;

    helperEl.innerHTML =
      cfg.helperPrompt +
      '<a href="' + cfg.helperHash + '" id="switch-admin-link">' +
      cfg.helperLink +
      '</a>';

    const switchLink = document.getElementById('switch-admin-link');
    if (switchLink) {
      switchLink.addEventListener('click', function (e) {
        e.preventDefault();
        setRole(cfg.nextRole);
        history.replaceState(null, '', cfg.helperHash);
      });
    }
  }

  // Listener klik tab peran dan pembaruan hash URL
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setRole(tab.dataset.role);
      history.replaceState(null, '', '#' + tab.dataset.role);
    });
  });

  // Mengisi kolom email dan kata sandi secara otomatis menggunakan akun demo peran aktif
  demoBtn.addEventListener('click', function () {
    const cfg = roles[activeRole];
    emailInput.value = cfg.email;
    passInput.value = cfg.pass;
    submitBtn.focus();
  });

  // Menyelaraskan peran aktif saat halaman pertama dibuka atau hash URL berubah
  function syncFromHash() {
    if (window.location.hash === '#admin') {
      setRole('admin');
    } else {
      setRole('pembeli');
    }
  }

  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
})();
