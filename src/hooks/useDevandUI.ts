import { useEffect, useRef } from "react";
import {
  createToastHost,
  initTheme,
  wireAccessibleDialog,
  type ColorScheme,
  type ThemeController,
  type ThemeId,
  type ToastHost,
} from "devand-ui";

/**
 * Manages devand-ui theme initialization with guaranteed cleanup() on unmount.
 */
export function useDevandTheme(themeId: ThemeId, colorScheme: ColorScheme, nightOverride: boolean) {
  const controllerRef = useRef<ThemeController | null>(null);

  useEffect(() => {
    const controller = initTheme({
      storageKey: "c-mandarin-theme",
      defaultTheme: themeId,
      defaultScheme: colorScheme,
    });
    controllerRef.current = controller;
    return () => {
      controller.cleanup();
      controllerRef.current = null;
    };
    // Initialize once on mount; updates handled below without recreating listeners
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const ctrl = controllerRef.current;
    if (!ctrl) return;
    if (nightOverride) {
      ctrl.setTheme("obsidian", { transition: false, persist: false });
      ctrl.setScheme("dark", { transition: false, persist: false });
      document.documentElement.dataset.nightSession = "true";
    } else {
      delete document.documentElement.dataset.nightSession;
      ctrl.setTheme(themeId, { transition: false, persist: true });
      ctrl.setScheme(colorScheme, { transition: false, persist: true });
    }
  }, [themeId, colorScheme, nightOverride]);
}

/**
 * Mounts singleton devand-ui ToastHost with guaranteed cleanup() on unmount.
 */
export function useDevandToasts() {
  const hostRef = useRef<ToastHost | null>(null);

  useEffect(() => {
    const host = createToastHost({ maxToasts: 3 });
    hostRef.current = host;
    return () => {
      host.cleanup();
      hostRef.current = null;
    };
  }, []);

  return {
    notify(message: string, variant: "default" | "success" | "error" | "warning" | "info" = "default") {
      hostRef.current?.show({ message, variant, duration: 3200 });
    },
  };
}

/**
 * Wires native accessible dialog helpers from devand-ui with cleanup().
 */
export function useAccessibleDialogRef(dialogRef: React.RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const cleanup = wireAccessibleDialog(el);
    return () => cleanup();
  }, [dialogRef]);
}
