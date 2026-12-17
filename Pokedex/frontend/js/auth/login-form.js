import { loginUser } from "./auth-api.js";
import { clearFieldErrors, validateLoginForm } from "./auth-validation.js";
import { saveSession } from "../core/session.js";
import { hideFeedback, showFeedback } from "../shared/feedback.js";

// Comportamiento exclusivo del formulario de inicio de sesión.
export function initLoginForm({ feedback }) {
  const form = document.querySelector("#login-form");
  const email = document.querySelector("#login-email");
  const password = document.querySelector("#login-password");
  const submit = form.querySelector("[type='submit']");

  form.addEventListener("input", () => clearFieldErrors(form));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideFeedback(feedback);
    if (!validateLoginForm({ email, password })) {
      showFeedback(feedback, "Revisa los campos marcados antes de entrar.", { isError: true });
      return;
    }

    submit.disabled = true;
    submit.textContent = "CARGANDO PARTIDA…";
    try {
      const result = await loginUser({
        email: email.value.trim().toLowerCase(),
        password: password.value,
      });
      saveSession({ token: result.token, user: result.user });
      showFeedback(feedback, result.message || "Sesión iniciada. Entrando a la Pokédex…");
      window.location.href = "dashboard.html";
    } catch (error) {
      showFeedback(feedback, error.message, { isError: true });
      submit.disabled = false;
      submit.textContent = "▶ ENTRAR A LA POKéDEX";
    }
  });
}
