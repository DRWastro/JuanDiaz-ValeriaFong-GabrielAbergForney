// Validación visual en el cliente. La validación definitiva sigue en FastAPI;
// esto solo evita viajes innecesarios y marca el campo exacto con problema.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    validateRequired(firstName, "El nombre"),
    validateRequired(lastName, "El apellido"),
    validateEmail(email),
  ];

  if (!password.value) {
    results.push(setFieldError(password, "La contraseña es obligatoria."));
  } else {
    results.push(setFieldError(
      password,
      password.value.length >= 6 ? "" : "La contraseña debe tener al menos 6 caracteres.",
    ));
  }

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
