// Validación visual en el cliente. La validación definitiva sigue en FastAPI;
// esto solo evita viajes innecesarios y marca el campo exacto con problema.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 15;
const SPECIAL_CHAR_PATTERN = /[^A-Za-z0-9\s]/g;

export function setFieldError(input, message) {
  const errorElement = document.querySelector(`[data-error-for="${input.id}"]`);
  input.classList.toggle("is-invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
  if (errorElement) errorElement.textContent = message ?? "";
  return !message;
}

export function clearFieldErrors(form) {
  form.querySelectorAll(".field__input").forEach((input) => setFieldError(input, ""));
}

function validateRequired(input, label) {
  return setFieldError(input, input.value.trim() ? "" : `${label} es obligatorio.`);
}

function validateName(input, label) {
  const value = input.value.trim();
  if (!value) return setFieldError(input, `${label} es obligatorio.`);
  if (value.length > MAX_NAME_LENGTH) {
    return setFieldError(input, `${label} debe tener máximo ${MAX_NAME_LENGTH} caracteres.`);
  }
  return setFieldError(input, "");
}

function validatePasswordStrength(input) {
  const value = input.value;
  if (!value) return setFieldError(input, "La contraseña es obligatoria.");
  if (value.length < 6) {
    return setFieldError(input, "La contraseña debe tener al menos 6 caracteres.");
  }
  if (!/[A-Z]/.test(value)) {
    return setFieldError(input, "La contraseña debe incluir al menos 1 mayúscula.");
  }
  if (!/[a-z]/.test(value)) {
    return setFieldError(input, "La contraseña debe incluir al menos 1 minúscula.");
  }
  const specials = value.match(SPECIAL_CHAR_PATTERN) || [];
  if (specials.length < 2) {
    return setFieldError(input, "La contraseña debe incluir al menos 2 caracteres especiales.");
  }
  return setFieldError(input, "");
}

function validateEmail(input) {
  const value = input.value.trim();
  if (!value) return setFieldError(input, "El correo es obligatorio.");
  return setFieldError(input, EMAIL_PATTERN.test(value) ? "" : "Escribe un correo válido.");
}

export function validateLoginForm({ email, password }) {
  return [validateEmail(email), validateRequired(password, "La contraseña")].every(Boolean);
}

export function validateRegisterForm({ firstName, lastName, email, password, confirmPassword }) {
  const results = [
    validateName(firstName, "El nombre"),
    validateName(lastName, "El apellido"),
    validateEmail(email),
    validatePasswordStrength(password),
  ];

  if (!confirmPassword.value) {
    results.push(setFieldError(confirmPassword, "Confirma tu contraseña."));
  } else {
    results.push(setFieldError(
      confirmPassword,
      confirmPassword.value === password.value ? "" : "Las contraseñas no coinciden.",
    ));
  }

  return results.every(Boolean);
}
