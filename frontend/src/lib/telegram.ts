/**
 * Telegram Mini Apps SDK integration, isolated to this one file.
 *
 * Everything else in the app imports from here, not from
 * `@telegram-apps/sdk-react` directly. In SDK v3 almost every bridge call
 * may be unavailable on a given client, so each one has to be guarded with
 * `.isAvailable()` / `.ifAvailable()` — keeping that dance in one place
 * means a future SDK version only touches this file, not every component
 * that happens to read the user's name or trigger a haptic.
 *
 * Runs fine outside Telegram too (e.g. opening the dev server in a normal
 * browser tab): `initTelegram()` catches the failure and the rest of the
 * app falls back to a placeholder guest identity instead of crashing.
 */
import { useEffect, useState } from 'react';
import {
  init,
  miniApp,
  themeParams,
  viewport,
  backButton,
  mainButton,
  closingBehavior,
  swipeBehavior,
  initData,
  hapticFeedback,
  useSignal,
} from '@telegram-apps/sdk-react';
import type { TelegramUser } from '@/types';

let initPromise: Promise<boolean> | null = null;

// Keep in sync with --space-void in styles/globals.css. Duplicated here only
// because the SDK's color setters need a literal hex string, not a CSS
// variable reference.
const SPACE_VOID = '#0A0E1A';

/**
 * Makes Telegram's own header/background chrome match our dark palette,
 * regardless of the user's actual Telegram theme — see README > Design for
 * why this app leans into its own identity rather than adapting to whatever
 * theme someone happens to have set.
 */
function applyAppChrome() {
  miniApp.setHeaderColor.ifAvailable(SPACE_VOID);
  miniApp.setBackgroundColor.ifAvailable(SPACE_VOID);
}

/**
 * Boots the SDK once per page load. Safe to call more than once (e.g. React
 * StrictMode's double-invoke in dev) — later calls reuse the same promise.
 * Resolves `true` if a real Telegram bridge was found, `false` if we're
 * running standalone and should use placeholder data.
 */
export function initTelegram(): Promise<boolean> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      init(); // must run before any other SDK call; idempotent

      if (miniApp.mount.isAvailable()) {
        await miniApp.mount();
        applyAppChrome();
      }

      if (themeParams.mount.isAvailable()) {
        themeParams.mount();
        // Injects, and keeps live-updated, the --tg-theme-* CSS variables
        // used sparingly in tailwind.config.ts for native chrome colors.
        themeParams.bindCssVars.ifAvailable();
      }

      if (viewport.mount.isAvailable()) {
        await viewport.mount();
        viewport.bindCssVars.ifAvailable(); // --tg-viewport-* + safe-area insets
        viewport.expand.ifAvailable();
      }

      if (backButton.mount.isAvailable()) backButton.mount();
      if (mainButton.mount.isAvailable()) mainButton.mount();

      if (closingBehavior.mount.isAvailable()) {
        closingBehavior.mount();
        // Confirm before closing — otherwise a stray swipe drops an
        // in-progress observation draft with no warning.
        closingBehavior.enableConfirmation.ifAvailable();
      }

      if (swipeBehavior.mount.isAvailable()) {
        swipeBehavior.mount();
        swipeBehavior.disableVertical.ifAvailable(); // don't fight page scroll
      }

      miniApp.ready.ifAvailable(); // hides Telegram's own loading spinner

      return true;
    } catch {
      // No Telegram bridge at all — most likely a plain browser tab during
      // development. Let the app render with placeholder data rather than
      // taking down the whole page.
      return false;
    }
  })();

  return initPromise;
}

/** True once initTelegram() has resolved, either way. Gate first paint on this. */
export function useTelegramReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    initTelegram().then(() => setReady(true));
  }, []);
  return ready;
}

/** Shown when there's no real Telegram session — i.e. dev mode outside Telegram. */
const GUEST_USER: TelegramUser = {
  id: 0,
  firstName: 'Guest Observer',
};

/**
 * The current Telegram user, reactively. Falls back to a placeholder guest
 * identity outside Telegram so screens don't need their own "no user" branch.
 *
 * `raw` is the signed initData string. Send it unmodified as
 * `Authorization: tma <raw>` (see services/api.ts) — never derive trust from
 * the parsed `user` object on the client, only the backend's HMAC check of
 * `raw` actually proves who someone is (see backend/src/middleware/telegramAuth.ts).
 */
export function useTelegramUser(): TelegramUser & { raw: string | null } {
  const user = useSignal(initData.user);
  const raw = useSignal(initData.raw);

  if (!user) return { ...GUEST_USER, raw: null };

  return {
    id: user.id,
    firstName: user.first_name,
    lastName: user.last_name,
    username: user.username,
    photoUrl: user.photo_url,
    raw: raw ?? null,
  };
}

/**
 * Shows Telegram's native back button for as long as the calling component
 * is mounted, wired to `onBack`. No-ops outside Telegram — pages should
 * still render their own in-content back affordance for that case.
 */
export function useTelegramBackButton(onBack: () => void, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !backButton.show.isAvailable()) return;

    backButton.show();
    const unsubscribe = backButton.onClick(onBack);

    return () => {
      unsubscribe();
      backButton.hide.ifAvailable();
    };
  }, [onBack, enabled]);
}

export type HapticStyle = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

/** Fires a haptic without callers needing to know the impact/notification split. */
export function triggerHaptic(style: HapticStyle) {
  if (style === 'success' || style === 'warning' || style === 'error') {
    hapticFeedback.notificationOccurred.ifAvailable(style);
  } else {
    hapticFeedback.impactOccurred.ifAvailable(style);
  }
}

export { mainButton };
