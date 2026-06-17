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

    // Trigger submitting state
    btnSubmit.disabled = true;
    const originalBtnHTML = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<div class="spinner"></div>';
    alertMessage.style.display = 'none';

    const loginData = {
      email: emailInput.value.trim(),
      senha: senhaInput.value
    };

    fetch(`${window.API_CONFIG.auth}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(loginData)
    })
    .then(async (response) => {
      const data = await response.json();
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      if (!response.ok) {
        throw new Error(data.message || 'Erro ao realizar login.');
      }

      // Store session
      localStorage.setItem('token', data.token);
      localStorage.setItem('nome', data.nome);
      localStorage.setItem('email', data.email);
      localStorage.setItem('role', data.role);

      // Async audit log
      fetch(`${window.API_CONFIG.log}/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: `Usuário ${data.email} realizou login com sucesso (Tipo: ${data.role})`,
          serviceName: 'auth-service',
          severity: 'INFO'
        })
      }).catch(err => console.error("Faha ao enviar log de login:", err));

      // Show success alert
      alertText.textContent = `Login realizado com sucesso! Redirecionando...`;
      alertMessage.className = 'alert alert-success animate-fade-in';
      alertMessage.style.backgroundColor = '#ecfdf5';
      alertMessage.style.color = '#065f46';
      alertMessage.style.borderColor = '#10b981';
      alertMessage.style.display = 'flex';
      
      loginForm.reset();

      // Redirect by role
      setTimeout(() => {
        if (data.role === 'DRIVER') {
          window.location.href = 'motorista.html';
        } else if (data.role === 'ADMIN') {
          window.location.href = 'admin.html';
        } else {
          window.location.href = 'dashboard.html';
        }
      }, 1500);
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
