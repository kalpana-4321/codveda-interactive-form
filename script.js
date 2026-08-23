/**
 * Interactive Form — Real-time Validation (Task 2)
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('signup-form');
  const successPanel = document.getElementById('form-success');
  const resetBtn = document.getElementById('reset-form');

  if (!form) return;

  // ---- Field definitions & validators ----
  const fields = {
    name: {
      el: document.getElementById('name'),
      errorEl: document.getElementById('name-error'),
      validate(value) {
        if (!value.trim()) return 'Name is required.';
        if (value.trim().length < 2) return 'Name must be at least 2 characters.';
        if (!/^[a-zA-Z\s'-]+$/.test(value.trim())) {
          return 'Name can only contain letters, spaces, hyphens, or apostrophes.';
        }
        return '';
      }
    },
    email: {
      el: document.getElementById('email'),
      errorEl: document.getElementById('email-error'),
      validate(value) {
        if (!value.trim()) return 'Email is required.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRegex.test(value.trim())) return 'Please enter a valid email address.';
        return '';
      }
    },
    phone: {
      el: document.getElementById('phone'),
      errorEl: document.getElementById('phone-error'),
      validate(value) {
        if (!value.trim()) return 'Phone number is required.';
        const cleaned = value.replace(/[\s\-\(\)]/g, '');
        if (!/^\+?\d{7,15}$/.test(cleaned)) {
          return 'Enter a valid phone number (7–15 digits).';
        }
        return '';
      }
    },
    password: {
      el: document.getElementById('password'),
      errorEl: document.getElementById('password-error'),
      validate(value) {
        if (!value) return 'Password is required.';
        if (value.length < 8) return 'Password must be at least 8 characters.';
        if (!/[A-Z]/.test(value)) return 'Include at least one uppercase letter.';
        if (!/[a-z]/.test(value)) return 'Include at least one lowercase letter.';
        if (!/[0-9]/.test(value)) return 'Include at least one number.';
        if (!/[^A-Za-z0-9]/.test(value)) return 'Include at least one special character.';
        return '';
      }
    }
  };

  // ---- Password strength ----
  function getPasswordStrength(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (value.length >= 12) score = Math.min(4, score + 1);
    return Math.min(4, score);
  }

  const strengthSegments = document.querySelectorAll('.strength-segment');
  const strengthText = document.querySelector('.strength-text');
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];

  function updateStrengthMeter(value) {
    const level = getPasswordStrength(value);
    strengthSegments.forEach((seg, i) => {
      seg.classList.toggle('active', i < level);
    });
    strengthText.textContent = value ? strengthLabels[level] : '';
  }

  // ---- Show / clear field errors ----
  function setFieldState(key, message) {
    const field = fields[key];
    if (!field) return;

    if (message) {
      field.el.classList.add('invalid');
      field.el.classList.remove('valid');
      field.errorEl.textContent = message;
      field.errorEl.classList.add('visible');
      field.el.setAttribute('aria-invalid', 'true');
    } else {
      field.el.classList.remove('invalid');
      field.el.classList.add('valid');
      field.errorEl.textContent = '';
      field.errorEl.classList.remove('visible');
      field.el.setAttribute('aria-invalid', 'false');
    }
  }

  function clearFieldState(key) {
    const field = fields[key];
    if (!field) return;
    field.el.classList.remove('invalid', 'valid');
    field.errorEl.textContent = '';
    field.errorEl.classList.remove('visible');
    field.el.removeAttribute('aria-invalid');
  }

  // ---- Focus / Blur / Input events ----
  Object.keys(fields).forEach(key => {
    const field = fields[key];
    const input = field.el;
    let hasBlurred = false;

    input.addEventListener('focus', () => {
      // Focus styles handled by CSS
    });

    input.addEventListener('blur', () => {
      hasBlurred = true;
      const message = field.validate(input.value);
      setFieldState(key, message);
    });

    input.addEventListener('input', () => {
      if (key === 'password') {
        updateStrengthMeter(input.value);
      }

      // Live validation only after the field has been blurred once
      if (hasBlurred) {
        const message = field.validate(input.value);
        setFieldState(key, message);
      } else if (input.value.trim() === '') {
        clearFieldState(key);
      }
    });
  });

  // ---- Password visibility toggle ----
  const toggleBtn = document.querySelector('.toggle-password');
  const passwordInput = fields.password.el;
  const eyeIcon = toggleBtn?.querySelector('.icon-eye');
  const eyeOffIcon = toggleBtn?.querySelector('.icon-eye-off');

  if (toggleBtn && passwordInput) {
    toggleBtn.addEventListener('click', () => {
      const isPassword = passwordInput.type === 'password';
      passwordInput.type = isPassword ? 'text' : 'password';
      eyeIcon.classList.toggle('hidden', isPassword);
      eyeOffIcon.classList.toggle('hidden', !isPassword);
      toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  }

  // ---- Form submit ----
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isValid = true;

    Object.keys(fields).forEach(key => {
      const message = fields[key].validate(fields[key].el.value);
      setFieldState(key, message);
      if (message) isValid = false;
    });

    if (!isValid) {
      const firstInvalid = form.querySelector('input.invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Success
    form.classList.add('hidden');
    successPanel.classList.remove('hidden');
  });

  // ---- Reset form ----
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      Object.keys(fields).forEach(key => clearFieldState(key));
      updateStrengthMeter('');
      successPanel.classList.add('hidden');
      form.classList.remove('hidden');
      fields.name.el.focus();
    });
  }
});
