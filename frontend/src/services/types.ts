import type { Comment, Observation, ObservationFilters, ObservationInput, Page } from '@/types';

/**
 * Everything the UI needs to read/write observation data, behind one
 * interface. `services/index.ts` decides which implementation is live —
 * today that's an in-memory mock (mockObservationService.ts); later it's
 * real HTTP calls to the backend. Components and hooks should depend on
 * this interface, never import a concrete implementation directly.
 */
export interface ObservationService {
  list(filters: ObservationFilters, cursor?: string): Promise<Page<Observation>>;
  getById(id: string): Promise<Observation | null>;
  create(input: ObservationInput): Promise<Observation>;
  update(id: string, input: ObservationInput): Promise<Observation>;
  remove(id: string): Promise<void>;
  setLiked(id: string, liked: boolean): Promise<void>;
  listComments(observationId: string): Promise<Comment[]>;
  addComment(observationId: string, text: string): Promise<Comment>;
}

export interface SkyObjectSuggestion {
  name: string;
  /** 0–1 */
  confidence: number;
}

/**
 * The extension point for the AI features from the brief. Both methods are
 * real async calls today — they just resolve to "nothing found" (see
 * mockAIService.ts) instead of hitting a model. Wiring a real backend
 * endpoint here is the entire integration: ObservationForm already calls
 * both and handles an empty result gracefully.
 */
export interface AIService {
  /** Suggests sky objects likely visible in a photo, most confident first. */
  identifySkyObjectsInPhoto(photoUrl: string): Promise<SkyObjectSuggestion[]>;
  /** Produces a short summary of free-text notes. */
  summarizeNotes(notes: string): Promise<string>;
}
