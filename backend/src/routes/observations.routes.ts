import { Router } from 'express';
import { requireTelegramAuth } from '../middleware/telegramAuth';
import { createObservation, getObservation, listObservations } from '../controllers/observations.controller';

export const observationsRouter = Router();

// Reading the feed doesn't require proving identity; creating one does. For
// a fully private app, move requireTelegramAuth onto the GETs too.
observationsRouter.get('/', listObservations);
observationsRouter.get('/:id', getObservation);
observationsRouter.post('/', requireTelegramAuth, createObservation);

// Not implemented yet, by design — see root README. Same pattern as above:
//   PATCH  /:id             update, same shape as createObservation
//   DELETE /:id
//   POST   /:id/like        upsert/delete a Like row for req.telegramUser
//   GET    /:id/comments
//   POST   /:id/comments
