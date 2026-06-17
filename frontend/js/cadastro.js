document.addEventListener('DOMContentLoaded', () => {
  const cadastroForm = document.getElementById('cadastro-form');
  const nomeInput = document.getElementById('nome');
  const emailInput = document.getElementById('email');
  const senhaInput = document.getElementById('senha');
  const confirmInput = document.getElementById('confirmar-senha');

  const nomeWrapper = document.getElementById('nome-wrapper');
  const emailWrapper = document.getElementById('email-wrapper');
  const senhaWrapper = document.getElementById('senha-wrapper');
  const confirmWrapper = document.getElementById('confirmar-senha-wrapper');

  const nomeError = document.getElementById('nome-error');
  const emailError = document.getElementById('email-error');
  const senhaError = document.getElementById('senha-error');
  const confirmError = document.getElementById('confirmar-senha-error');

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

  // Real-time validations
  nomeInput.addEventListener('input', () => {
    if (!nomeInput.value.trim()) {
      setError(nomeWrapper, nomeError, 'O nome é obrigatório.');
    } else if (nomeInput.value.trim().length < 3) {
      setError(nomeWrapper, nomeError, 'O nome deve ter pelo menos 3 caracteres.');
    } else {
      clearError(nomeWrapper, nomeError);
    }
  });

  emailInput.addEventListener('input', () => {
    if (!emailInput.value.trim()) {
      setError(emailWrapper, emailError, 'O e-mail é obrigatório.');
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailWrapper, emailError, 'Insira um e-mail válido.');
    } else {
      clearError(emailWrapper, emailError);
    }
  });

  senhaInput.addEventListener('input', () => {
    if (!senhaInput.value) {
      setError(senhaWrapper, senhaError, 'A senha é obrigatória.');
    } else if (senhaInput.value.length < 6) {
      setError(senhaWrapper, senhaError, 'A senha deve ter pelo menos 6 caracteres.');
    } else {
      clearError(senhaWrapper, senhaError);
    }
    
    // Re-validate confirmation if it has value
    if (confirmInput.value) {
      if (confirmInput.value !== senhaInput.value) {
        setError(confirmWrapper, confirmError, 'As senhas não coincidem.');
      } else {
        clearError(confirmWrapper, confirmError);
      }
    }
  });

  confirmInput.addEventListener('input', () => {
    if (!confirmInput.value) {
      setError(confirmWrapper, confirmError, 'A confirmação de senha é obrigatória.');
    } else if (confirmInput.value !== senhaInput.value) {
      setError(confirmWrapper, confirmError, 'As senhas não coincidem.');
    } else {
      clearError(confirmWrapper, confirmError);
    }
  });

  // Submit validation
  cadastroForm.addEventListener('submit', (e) => {
    e.preventDefault();

    let isFormValid = true;

    // Validate Name
    if (!nomeInput.value.trim()) {
      setError(nomeWrapper, nomeError, 'O nome é obrigatório.');
      isFormValid = false;
    } else if (nomeInput.value.trim().length < 3) {
      setError(nomeWrapper, nomeError, 'O nome deve ter pelo menos 3 caracteres.');
      isFormValid = false;
    } else {
      clearError(nomeWrapper, nomeError);
    }

    // Validate Email
    if (!emailInput.value.trim()) {
      setError(emailWrapper, emailError, 'O e-mail é obrigatório.');
      isFormValid = false;
    } else if (!isValidEmail(emailInput.value.trim())) {
      setError(emailWrapper, emailError, 'Insira um e-mail válido.');
      isFormValid = false;
    } else {
      clearError(emailWrapper, emailError);
    }

    // Validate Password
    if (!senhaInput.value) {
      setError(senhaWrapper, senhaError, 'A senha é obrigatória.');
      isFormValid = false;
    } else if (senhaInput.value.length < 6) {
      setError(senhaWrapper, senhaError, 'A senha deve ter pelo menos 6 caracteres.');
      isFormValid = false;
    } else {
      clearError(senhaWrapper, senhaError);
    }

    // Validate Confirm Password
    if (!confirmInput.value) {
      setError(confirmWrapper, confirmError, 'A confirmação de senha é obrigatória.');
      isFormValid = false;
    } else if (confirmInput.value !== senhaInput.value) {
      setError(confirmWrapper, confirmError, 'As senhas não coincidem.');
      isFormValid = false;
    } else {
      clearError(confirmWrapper, confirmError);
    }

    if (!isFormValid) {
      return;
    }

    // Show loading spinner
    btnSubmit.disabled = true;
    const originalBtnHTML = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<div class="spinner"></div>';
    alertMessage.style.display = 'none';

    const roleInput = document.getElementById('role');
    const registerData = {
      nome: nomeInput.value.trim(),
      email: emailInput.value.trim(),
      senha: senhaInput.value,
      role: roleInput ? roleInput.value : 'PASSENGER'
    };

    fetch(`${window.API_CONFIG.auth}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(registerData)
    })
    .then(async (response) => {
      const data = await response.json();
      btnSubmit.disabled = false;
      btnSubmit.innerHTML = originalBtnHTML;

      if (!response.ok) {
        throw new Error(data.message || 'Erro ao realizar cadastro.');
      }

      // Show success alert
      alertText.textContent = `Conta criada com sucesso! Redirecionando...`;
      alertMessage.className = 'alert alert-success animate-fade-in';
      alertMessage.style.backgroundColor = '#ecfdf5';
      alertMessage.style.color = '#065f46';
      alertMessage.style.borderColor = '#10b981';
      alertMessage.style.display = 'flex';

      cadastroForm.reset();

      // Redirect to login.html
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);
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
