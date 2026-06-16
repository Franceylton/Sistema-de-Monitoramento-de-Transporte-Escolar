document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('email');
  const senhaInput = document.getElementById('senha');
  const emailWrapper = document.getElementById('email-wrapper');
  const senhaWrapper = document.getElementById('senha-wrapper');
  const emailError = document.getElementById('email-error');
  const senhaError = document.getElementById('senha-error');
  const btnSubmit = document.getElementById('btn-submit');
  const alertMessage = document.getElementById('alert-message');
  const alertText = document.getElementById('alert-text');

  // Helper to check valid email
  function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Error state helpers
  function setError(input, wrapper, errorDiv, message) {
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
      setError(emailInput, emailWrapper, emailError, 'O email é obrigatório.');
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailInput, emailWrapper, emailError, 'Insira um endereço de email válido.');
    } else {
      clearError(emailWrapper, emailError);
    }
  });

  // Real-time password validation
  senhaInput.addEventListener('input', () => {
    if (!senhaInput.value) {
      setError(senhaInput, senhaWrapper, senhaError, 'A senha é obrigatória.');
    } else if (senhaInput.value.length < 6) {
      setError(senhaInput, senhaWrapper, senhaError, 'A senha deve ter pelo menos 6 caracteres.');
    } else {
      clearError(senhaWrapper, senhaError);
    }
  });

  // Form submit handler
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isFormValid = true;

    // Validate email
    if (!emailInput.value.trim()) {
      setError(emailInput, emailWrapper, emailError, 'O email é obrigatório.');
      isFormValid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailInput, emailWrapper, emailError, 'Insira um endereço de email válido.');
      isFormValid = false;
    } else {
      clearError(emailWrapper, emailError);
    }

    // Validate password
    if (!senhaInput.value) {
      setError(senhaInput, senhaWrapper, senhaError, 'A senha é obrigatória.');
      isFormValid = false;
    } else if (senhaInput.value.length < 6) {
      setError(senhaInput, senhaWrapper, senhaError, 'A senha deve ter pelo menos 6 caracteres.');
      isFormValid = false;
    } else {
      clearError(senhaWrapper, senhaError);
    }

    if (!isFormValid) {
      return;
    }

    // Trigger simulated submitting state
    btnSubmit.disabled = true;
    const originalBtnHTML = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<div class="spinner"></div>';
    alertMessage.style.display = 'none';

    setTimeout(() => {
      // Restore submit button
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      // Show success alert
      const email = emailInput.value.trim();
      alertText.textContent = `Login realizado com sucesso como ${email}! Redirecionando...`;
      alertMessage.className = 'alert alert-success animate-fade-in';
      alertMessage.style.display = 'flex';
      
      // Clear values
      loginForm.reset();

      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 1500);
    }, 1500);
  });
});
