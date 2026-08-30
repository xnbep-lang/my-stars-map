import { mockObservationService } from './mockObservationService';
import { apiObservationService } from './apiObservationService';
import { mockAIService } from './mockAIService';
import type { AIService, ObservationService } from './types';

/**
 * The only place the rest of the app should import a concrete service
 * implementation from. If VITE_API_BASE_URL is set (see root README >
 * Deploying to Render), this talks to the real backend; otherwise it falls
 * back to the in-memory mock, so the frontend still runs standalone with
 * zero setup for local UI work. Every component and hook already depends
 * on the ObservationService / AIService interfaces (services/types.ts),
 * never on these implementations directly, so nothing else needs to change
 * as this toggle flips.
 */
const useRealBackend = Boolean(import.meta.env.VITE_API_BASE_URL);

export const observationService: ObservationService = useRealBackend ? apiObservationService : mockObservationService;
// No real AI endpoint is wired up either way yet — see backend/src/routes/ai.routes.ts.
export const aiService: AIService = mockAIService;
