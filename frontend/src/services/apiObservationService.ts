import { apiFetch, API_BASE_URL } from '@/lib/apiClient';
import type { Comment, Observation, ObservationFilters, ObservationInput, Page } from '@/types';
import type { ObservationService } from './types';

function buildQuery(filters: ObservationFilters, cursor?: string): string {
  const params = new URLSearchParams();
  if (filters.query) params.set('query', filters.query);
  if (filters.skyObjectId) params.set('skyObjectId', filters.skyObjectId);
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters.dateTo) params.set('dateTo', filters.dateTo);
  if (filters.locationQuery) params.set('locationQuery', filters.locationQuery);
  if (cursor) params.set('cursor', cursor);
  return params.toString();
}

/**
 * Real implementation of ObservationService, talking to the Express/Prisma
 * backend over HTTP. services/index.ts switches to this once
 * VITE_API_BASE_URL is set (see root README > Deploying to Render) —
 * every component already depends on the ObservationService interface,
 * so this file is the entire migration off mock data.
 *
 * The backend doesn't implement update/remove/setLiked/comments yet (see
 * root README, "not implemented by design") — those throw a clear error
 * here rather than silently doing nothing, so it's obvious what's missing
 * instead of a confusing network failure.
 */
export const apiObservationService: ObservationService = {
  list(filters, cursor) {
    return apiFetch<Page<Observation>>(`/api/observations?${buildQuery(filters, cursor)}`);
  },

  async getById(id) {
    // Handled directly (not via apiFetch) so a 404 resolves to null,
    // matching the interface's contract, rather than throwing like every
    // other non-2xx response should.
    const res = await fetch(`${API_BASE_URL}/api/observations/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Failed to load observation ${id}`);
    return res.json();
  },

  create(input: ObservationInput) {
    return apiFetch<Observation>('/api/observations', { method: 'POST', body: JSON.stringify(input) });
  },

  update(): Promise<Observation> {
    throw new Error('Not implemented on the backend yet — see backend/src/routes/observations.routes.ts');
  },

  remove(): Promise<void> {
    throw new Error('Not implemented on the backend yet — see backend/src/routes/observations.routes.ts');
  },

  setLiked(): Promise<void> {
    throw new Error('Not implemented on the backend yet — see backend/src/routes/observations.routes.ts');
  },

  listComments(): Promise<Comment[]> {
    throw new Error('Not implemented on the backend yet — see backend/src/routes/observations.routes.ts');
  },

  addComment(): Promise<Comment> {
    throw new Error('Not implemented on the backend yet — see backend/src/routes/observations.routes.ts');
  },
};
