import { Platform } from "react-native";

const STORAGE_KEY = "prosa:present-mode";
const KEEP_KEYS = ["prosa.session.v1", "prosa.journey.v1", "prosa.onboarding.v1", "prosa.locale.synced.v1", STORAGE_KEY];

/**
 * Modo apresentação (?present=1): ativa recursos exclusivos de palco
 * (popup de escolha livre de cenário + reset rápido via ?reset=1) sem afetar
 * o fluxo padrão do app nem os testes automatizados.
 */
export function isPresentationMode(): boolean {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return false;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get("present");
    if (flag === "1") {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
      return true;
    }
    if (flag === "0") {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return false;
    }
    return window.sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remove sessão de hoje, régua e cache de lição do localStorage mantendo login e meta diária. */
export function wipeTodayLocalSession(): void {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return;
  }
  try {
    const keys = Object.keys(window.localStorage);
    for (const key of keys) {
      const keep = KEEP_KEYS.some((fragment) => key.includes(fragment));
      if (!keep) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Se a URL tiver ?reset=1 (no modo apresentação), zera a sessão local de hoje
 * ANTES de hidratar o progresso e limpa o parâmetro da URL.
 */
export function consumePresentationReset(): boolean {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return false;
  }
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("present") === "1") {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    }
    if (url.searchParams.get("reset") !== "1") {
      return false;
    }
    wipeTodayLocalSession();
    url.searchParams.delete("reset");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    return true;
  } catch {
    return false;
  }
}
