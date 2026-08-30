import type { Request, Response } from 'express';
import { z } from 'zod';
import * as observationsService from '../services/observations.service';

// HTTP-boundary validation lives here, in the controller — the service
// layer takes already-validated, plain TypeScript data and knows nothing
// about Express or request bodies. Kept close to the frontend's
// ObservationInput shape (frontend/src/types/index.ts); reconcile against
// that file if the two drift.
const createObservationSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  date: z.string(), // "YYYY-MM-DD"
  time: z.string(), // "HH:mm"
  location: z.object({ label: z.string().min(1), lat: z.number().optional(), lng: z.number().optional() }),
  weather: z
    .object({
      seeing: z.string().optional(),
      transparency: z.string().optional(),
      cloudCoverPercent: z.number().optional(),
      moonPhase: z.string().optional(),
      temperatureC: z.number().optional(),
      notes: z.string().optional(),
    })
    .optional(),
  instrument: z.object({ type: z.string(), label: z.string().optional() }).optional(),
  skyObjects: z.array(z.object({ name: z.string(), catalogId: z.string().optional(), category: z.string() })),
  photos: z.array(z.object({ url: z.string(), caption: z.string().optional() })),
  tags: z.array(z.string()),
  notes: z.string().optional(),
});

export async function listObservations(req: Request, res: Response) {
  const { query, skyObjectId, dateFrom, dateTo, locationQuery, cursor } = req.query as Record<
    string,
    string | undefined
  >;

  const result = await observationsService.listObservations(
    { query, skyObjectId, dateFrom, dateTo, locationQuery },
    cursor,
  );
  res.json(result);
}

export async function getObservation(req: Request, res: Response) {
  const observation = await observationsService.getObservation(req.params.id);
  if (!observation) return res.status(404).json({ error: 'Observation not found' });
  res.json(observation);
}

export async function createObservation(req: Request, res: Response) {
  const parsed = createObservationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request body', details: parsed.error.flatten() });
  }

  // requireTelegramAuth runs before this handler (see observations.routes.ts),
  // so req.telegramUser is always set here.
  const created = await observationsService.createObservation(parsed.data, req.telegramUser!);
  res.status(201).json(created);
}
