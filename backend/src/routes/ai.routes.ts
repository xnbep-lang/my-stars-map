import { Router } from 'express';
import { requireTelegramAuth } from '../middleware/telegramAuth';

export const aiRouter = Router();

/**
 * Both routes are real, mounted endpoints that return 501 rather than being
 * left out entirely — that way the frontend's calls to them fail loudly and
 * specifically once wired to a real client, instead of 404ing into a
 * generic handler.
 *
 * To implement: call the Claude API — a vision-capable model for
 * identify-objects (send the photo, ask for likely sky objects with a
 * confidence score each), a text model for summarize-notes. Both are a
 * single API call; see docs.claude.com for the request shape.
 */
aiRouter.post('/identify-objects', requireTelegramAuth, (_req, res) => {
  res.status(501).json({ error: 'Not implemented — see backend/src/routes/ai.routes.ts' });
});

aiRouter.post('/summarize-notes', requireTelegramAuth, (_req, res) => {
  res.status(501).json({ error: 'Not implemented — see backend/src/routes/ai.routes.ts' });
});
