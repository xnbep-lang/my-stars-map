import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { observationsRouter } from './routes/observations.routes';
import { aiRouter } from './routes/ai.routes';

const app = express();

// Accepted origins: explicit CORS_ORIGIN (comma-separated — handy for local
// dev or a custom domain) plus FRONTEND_HOST, which Render populates
// automatically from the frontend service when deployed via render.yaml's
// `fromService` reference. That value may or may not include a scheme
// depending on what Render's Blueprint resolves it to, so this normalizes
// either way rather than betting on one — a wrong guess here would silently
// break every request from the deployed frontend.
const explicitOrigins = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()) ?? [];
const frontendHost = process.env.FRONTEND_HOST?.replace(/^https?:\/\//, '');
const corsOrigins = [...explicitOrigins, frontendHost && `https://${frontendHost}`].filter(
  (origin): origin is string => Boolean(origin),
);

app.use(cors({ origin: corsOrigins.length > 0 ? corsOrigins : true }));
app.use(express.json({ limit: '5mb' })); // generous-ish in case photo payloads go through as base64 later

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/observations', observationsRouter);
app.use('/api/ai', aiRouter);

// Centralized error handler so a thrown error in any route becomes a clean
// JSON 500 instead of Express's default HTML stack trace.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const port = Number(process.env.PORT) || 8787;
app.listen(port, '0.0.0.0', () => console.log(`my-stars-map backend listening on :${port}`));
