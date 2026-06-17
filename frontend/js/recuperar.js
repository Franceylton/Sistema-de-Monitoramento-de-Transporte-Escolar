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

    const recoverData = {
      email: emailInput.value.trim()
    };

    fetch(`${window.API_CONFIG.auth}/recover`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(recoverData)
    })
    .then(async (response) => {
      const data = await response.json();
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      if (!response.ok) {
        throw new Error(data.message || 'Erro ao processar recuperação.');
      }

      // Show success alert
      alertText.textContent = data.message || `E-mail de recuperação enviado com sucesso!`;
      alertMessage.className = 'alert alert-success animate-fade-in';
      alertMessage.style.backgroundColor = '#ecfdf5';
      alertMessage.style.color = '#065f46';
      alertMessage.style.borderColor = '#10b981';
      alertMessage.style.display = 'flex';

      recuperarForm.reset();
    })
    .catch((error) => {
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      // Show error alert
      alertText.textContent = error.message || 'Erro de conexão com o servidor.';
      alertMessage.className = 'alert alert-error animate-fade-in';
      alertMessage.style.backgroundColor = '#fecaca';
      alertMessage.style.color = '#991b1b';
      alertMessage.style.borderColor = '#f87171';
      alertMessage.style.display = 'flex';
    });
  });
});
