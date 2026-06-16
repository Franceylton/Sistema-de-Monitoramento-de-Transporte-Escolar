document.addEventListener('DOMContentLoaded', () => {
  const recuperarForm = document.getElementById('recuperar-form');
  const emailInput = document.getElementById('email');
  const emailWrapper = document.getElementById('email-wrapper');
  const emailError = document.getElementById('email-error');
  const btnSubmit = document.getElementById('btn-submit');
  const alertMessage = document.getElementById('alert-message');
  const alertText = document.getElementById('alert-text');

  // Helpers
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function setError(wrapper, errorDiv, message) {
    wrapper.classList.add('error');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
  }

  function clearError(wrapper, errorDiv) {
    wrapper.classList.remove('error');
    errorDiv.style.display = 'none';
    errorDiv.textContent = '';
  }

  // Real-time email validation
  emailInput.addEventListener('input', () => {
    if (!emailInput.value.trim()) {
      setError(emailWrapper, emailError, 'O e-mail é obrigatório.');
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailWrapper, emailError, 'Insira um e-mail válido.');
    } else {
      clearError(emailWrapper, emailError);
    }
  });

  // Submit action
  recuperarForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isFormValid = true;

    // Validate email
    if (!emailInput.value.trim()) {
      setError(emailWrapper, emailError, 'O e-mail é obrigatório.');
      isFormValid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailWrapper, emailError, 'Insira um e-mail válido.');
      isFormValid = false;
    } else {
      clearError(emailWrapper, emailError);
    }

    if (!isFormValid) {
      return;
    }

    // Show spinner loader state
    btnSubmit.disabled = true;
    const originalBtnHTML = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<div class="spinner"></div>';
    alertMessage.style.display = 'none';

    setTimeout(() => {
      // Restore button
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      // Show success alert
      const email = emailInput.value.trim();
      alertText.textContent = `E-mail de recuperação enviado com sucesso para ${email}!`;
      alertMessage.className = 'alert alert-success animate-fade-in';
      alertMessage.style.display = 'flex';

      recuperarForm.reset();
    }, 1500);
  });
});
