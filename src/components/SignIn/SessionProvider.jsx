import { useEffect, useState } from "react";
import { SessionContext } from "../../store/session";
import { loadSession, signIn } from "../../store/author";

const storageKey = "alena-diary-session";

function savedToken() {
  try {
    return sessionStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function remember(token) {
  try {
    if (token) sessionStorage.setItem(storageKey, token);
    else sessionStorage.removeItem(storageKey);
  } catch {
    // In a browser with storage disabled the session lasts until reload.
  }
}

export default function SessionProvider({ children }) {
  const [initialToken] = useState(savedToken);
  const [checking, setChecking] = useState(Boolean(initialToken));
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (!initialToken) return;
    const controller = new AbortController();
    loadSession(initialToken, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setSession(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) remember(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => controller.abort();
  }, [initialToken]);

  async function login(email, password) {
    const next = await signIn(email, password);
    remember(next.token);
    setSession(next);
  }

  function logout() {
    remember(null);
    setSession(null);
  }

  return (
    <SessionContext.Provider value={{ ...session, checking, login, logout }}>
      {children}
    </SessionContext.Provider>
  );
}
