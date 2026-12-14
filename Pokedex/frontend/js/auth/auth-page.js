import { initAuthTabs } from "./auth-tabs.js";
import { initLoginForm } from "./login-form.js";
import { initRegisterForm } from "./register-form.js";
import { initSessionCard } from "./session-card.js";
import { initMusicToggle } from "../audio/music-toggle.js";

// Punto de entrada de index.html: solo conecta los módulos de esta página.
const feedback = document.querySelector("#auth-feedback");
const tabs = initAuthTabs();

initMusicToggle();
initSessionCard();
initLoginForm({ feedback });
initRegisterForm({
  feedback,
  onRegistered(email) {
    tabs.activate("login");
    const loginEmail = document.querySelector("#login-email");
    loginEmail.value = email;
    document.querySelector("#login-password").focus();
  },
});
