// Estado de sesión: una sola responsabilidad, guardar/leer/borrar la partida.
const SESSION_KEY = "pokedex.session";

export function saveSession({ token, user }) {
  const session = { token: token ?? null, user: user ?? null, savedAt: Date.now() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return session && (session.token || session.user) ? session : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function hasSession() {
  return getSession() !== null;
}

export function trainerDisplayName(session = getSession()) {
  const user = session?.user;
  if (!user) return "Entrenador";
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fullName || user.email || "Entrenador";
}
