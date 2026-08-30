import type { AIService, SkyObjectSuggestion } from './types';

const LATENCY_MS = 600;
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

/**
 * No-op implementation of AIService. Deliberately a real async call that
 * resolves to "nothing found," rather than a stub that throws — that way
 * the UI's empty-result state is actually exercised during development,
 * not just assumed to work.
 *
 * To wire up the real thing: implement this same interface against backend
 * endpoints that call a vision model for identifySkyObjectsInPhoto and a
 * text model for summarizeNotes (backend/src/routes/ai.routes.ts already
 * has the two routes stubbed out — the Claude API is a reasonable fit for
 * both). Then swap the instance in services/index.ts; nothing else changes.
 */
export const mockAIService: AIService = {
  async identifySkyObjectsInPhoto(_photoUrl: string): Promise<SkyObjectSuggestion[]> {
    await delay();
    return [];
  },

  async summarizeNotes(_notes: string): Promise<string> {
    await delay();
    return '';
  },
};
