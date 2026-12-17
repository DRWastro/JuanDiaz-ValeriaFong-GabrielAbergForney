import { registerUser } from "./auth-api.js";
import { clearFieldErrors, validateRegisterForm } from "./auth-validation.js";
import { hideFeedback, showFeedback } from "../shared/feedback.js";

// Comportamiento exclusivo del formulario de registro.
// Al registrarse bien, pasa al login con el correo ya escrito.
export function initRegisterForm({ feedback, onRegistered }) {
  const form = document.querySelector("#register-form");
  const fields = {
    firstName: document.querySelector("#register-first-name"),
    lastName: document.querySelector("#register-last-name"),
    email: document.querySelector("#register-email"),
    password: document.querySelector("#register-password"),
    confirmPassword: document.querySelector("#register-confirm-password"),
  };
  const submit = form.querySelector("[type='submit']");

  form.addEventListener("input", () => clearFieldErrors(form));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideFeedback(feedback);
    if (!validateRegisterForm(fields)) {
      showFeedback(feedback, "Revisa los campos marcados antes de registrarte.", { isError: true });
      return;
    }

    submit.disabled = true;
    submit.textContent = "CREANDO ENTRENADOR…";
    try {
      const result = await registerUser({
        first_name: fields.firstName.value.trim(),
        last_name: fields.lastName.value.trim(),
        email: fields.email.value.trim().toLowerCase(),
        password: fields.password.value,
        confirm_password: fields.confirmPassword.value,
      });
      const registeredEmail = result.user?.email ?? fields.email.value.trim().toLowerCase();
      form.reset();
      onRegistered(registeredEmail);
      showFeedback(feedback, result.message || "Registro completado. Ahora inicia sesión.");
    } catch (error) {
      showFeedback(feedback, error.message, { isError: true });
    } finally {
      submit.disabled = false;
      submit.textContent = "▶ CREAR ENTRENADOR";
    }
  });
}
