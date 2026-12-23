(function () {
  const form = document.getElementById('daftar-form');
  const passwordInput = document.getElementById('reg-password');
  const confirmInput = document.getElementById('reg-password-confirm');

  if (!form || !passwordInput || !confirmInput) {
    return;
  }

  function validatePasswordMatch() {
    if (confirmInput.value && passwordInput.value !== confirmInput.value) {
      confirmInput.setCustomValidity('Kata sandi tidak sama.');
    } else {
      confirmInput.setCustomValidity('');
    }
  }

  passwordInput.addEventListener('input', validatePasswordMatch);
  confirmInput.addEventListener('input', validatePasswordMatch);

  form.addEventListener('submit', function (e) {
    validatePasswordMatch();
    if (!form.checkValidity()) {
      e.preventDefault();
      form.reportValidity();
    }
  });
})();
