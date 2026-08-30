import { useEffect } from 'react';
import { useTelegramUser } from '@/lib/telegram';
import { setAuthToken } from '@/lib/apiClient';

/**
 * Bridges the Telegram SDK's reactive `raw` initData into the plain-module
 * apiClient, which can't call hooks itself. Mount once, near the app root
 * (see App.tsx) — every apiObservationService call downstream picks up
 * whatever token this last synced.
 */
export function useSyncAuthToken() {
  const { raw } = useTelegramUser();

  useEffect(() => {
    setAuthToken(raw);
  }, [raw]);
}
