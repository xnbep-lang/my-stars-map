import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const BOT_TOKEN = process.env.BOT_TOKEN;
if (!BOT_TOKEN) {
  throw new Error('BOT_TOKEN is required — get it from @BotFather and set it in backend/.env');
}

// How old an initData payload can be before it's rejected. Telegram issues
// a fresh initData string on every Mini App launch, so this bounds how long
// a captured/replayed string stays usable — it's not how long a *session*
// built on top of it should last (that would be a separate mechanism, e.g.
// a short-lived JWT issued once this check passes).
const MAX_INIT_DATA_AGE_SECONDS = 24 * 60 * 60;

export interface TelegramAuthedUser {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      telegramUser?: TelegramAuthedUser;
    }
  }
}

/**
 * Validates Telegram's initData per the algorithm in Telegram's Bot API
 * docs: HMAC-SHA256 of the sorted, newline-joined data-check-string, keyed
 * by HMAC-SHA256("WebAppData", bot_token). This check is the only thing
 * that actually proves a request came from Telegram for this bot's user —
 * the parsed `user` object is just JSON sitting in a query string until
 * this passes, so nothing downstream should trust `req.body.user` or
 * similar; only `req.telegramUser`, set here, is trustworthy.
 *
 * Expects `Authorization: tma <raw_init_data>` — the convention used by the
 * community Telegram Mini Apps SDKs (see frontend/src/lib/telegram.ts,
 * where `raw` comes from).
 */
export function requireTelegramAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.header('authorization') ?? '';
  const [scheme, initData] = authHeader.split(' ');

  if (scheme?.toLowerCase() !== 'tma' || !initData) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header — expected "tma <initData>".' });
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) {
    return res.status(401).json({ error: 'Missing or malformed hash in initData.' });
  }
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = createHmac('sha256', 'WebAppData').update(BOT_TOKEN as string).digest();
  const computedHash = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  // Guard the length check before timingSafeEqual — it throws on mismatched
  // buffer lengths rather than returning false, and a malformed/truncated
  // hash should never be able to crash the request.
  const expected = Buffer.from(computedHash, 'hex');
  const actual = Buffer.from(hash, 'hex');
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return res.status(401).json({ error: 'Invalid initData signature.' });
  }

  const authDate = Number(params.get('auth_date'));
  if (!authDate || Date.now() / 1000 - authDate > MAX_INIT_DATA_AGE_SECONDS) {
    return res.status(401).json({ error: 'initData has expired — relaunch the Mini App.' });
  }

  const rawUser = params.get('user');
  if (!rawUser) {
    return res.status(401).json({ error: 'initData has no user payload.' });
  }

  const parsedUser = JSON.parse(rawUser);
  req.telegramUser = {
    id: parsedUser.id,
    firstName: parsedUser.first_name,
    lastName: parsedUser.last_name,
    username: parsedUser.username,
    photoUrl: parsedUser.photo_url,
  };

  next();
}
