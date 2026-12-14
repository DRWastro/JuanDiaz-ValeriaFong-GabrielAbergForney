// Alterna entre los paneles de login y registro. Nada más.
export function initAuthTabs() {
  const tabs = [...document.querySelectorAll("[data-auth-tab]")];
  const panels = {
    login: document.querySelector("#panel-login"),
    register: document.querySelector("#panel-register"),
  };

  function activate(name) {
    tabs.forEach((tab) => {
      const isActive = tab.dataset.authTab === name;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });
    Object.entries(panels).forEach(([panelName, panel]) => {
      panel.hidden = panelName !== name;
    });
  }

  tabs.forEach((tab) => tab.addEventListener("click", () => activate(tab.dataset.authTab)));
  return { activate };
}
