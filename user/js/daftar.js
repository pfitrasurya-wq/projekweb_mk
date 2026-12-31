/* ==========================================================================
   FRAYO — Halaman Daftar Akun (user/js/daftar.js)
   Memvalidasi kecocokan antara kata sandi dan konfirmasi kata sandi secara
   langsung (real-time) maupun saat formulir pendaftaran dikirimkan.
   ========================================================================== */
(function () {
  const form = document.getElementById('daftar-form');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-password-confirm');

  if (!form || !passwordInput || !confirmInput) {
    return;
  }

  // Menetapkan pesan validasi kustom jika konfirmasi kata sandi tidak cocok
  function validatePasswordMatch() {
    if (confirmInput.value && passwordInput.value !== confirmInput.value) {
      confirmInput.setCustomValidity('Kata sandi tidak sama.');
    } else {
      confirmInput.setCustomValidity('');
    }
  }

  // Jalankan validasi saat pengguna mengetik di salah satu kolom kata sandi
  passwordInput.addEventListener('input', validatePasswordMatch);
  confirmInput.addEventListener('input', validatePasswordMatch);

  // Cegah pengiriman formulir jika masih ada kolom yang belum valid
  form.addEventListener('submit', function (e) {
    validatePasswordMatch();
    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
    }
  });
})();
