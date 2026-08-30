import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from '@/components/layout/AppShell';
import { FeedPage } from '@/pages/FeedPage';
import { ObservationDetailPage } from '@/pages/ObservationDetailPage';
import { ObservationFormPage } from '@/pages/ObservationFormPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { useTelegramReady } from '@/lib/telegram';
import { useSyncAuthToken } from '@/hooks/useSyncAuthToken';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export function App() {
  const ready = useTelegramReady();
  useSyncAuthToken();

  // A brief blank frame here beats a flash of un-themed content before
  // Telegram's theme variables are bound (or before we've decided we're
  // running standalone, outside Telegram).
  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<FeedPage />} />
            <Route path="/new" element={<ObservationFormPage />} />
            <Route path="/observations/:id" element={<ObservationDetailPage />} />
            <Route path="/observations/:id/edit" element={<ObservationFormPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
