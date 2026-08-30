import { prisma } from '../lib/prisma';
import type { TelegramAuthedUser } from '../middleware/telegramAuth';

export interface CreateObservationData {
  title: string;
  description: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  location: { label: string; lat?: number; lng?: number };
  weather?: {
    seeing?: string;
    transparency?: string;
    cloudCoverPercent?: number;
    moonPhase?: string;
    temperatureC?: number;
    notes?: string;
  };
  instrument?: { type: string; label?: string };
  skyObjects: Array<{ name: string; catalogId?: string; category: string }>;
  photos: Array<{ url: string; caption?: string }>;
  tags: string[];
  notes?: string;
}

export interface ListObservationsFilters {
  query?: string;
  skyObjectId?: string;
  dateFrom?: string;
  dateTo?: string;
  locationQuery?: string;
}

const PAGE_SIZE = 10;

/** "2026-08" + a per-month sequence letter, e.g. "26-08A" — mirrors the
 *  scheme the frontend mock uses (see root README > Design). */
async function nextLogTag(date: Date): Promise<string> {
  const monthStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const monthEnd = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));

  const countThisMonth = await prisma.observation.count({
    where: { date: { gte: monthStart, lt: monthEnd } },
  });

  const yy = String(date.getUTCFullYear()).slice(2);
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  const letter = String.fromCharCode('A'.charCodeAt(0) + countThisMonth);
  return `${yy}-${mm}${letter}`;
}

function findWithRelations(id: string) {
  return prisma.observation.findUnique({
    where: { id },
    include: { author: true, photos: true, skyObjects: { include: { skyObject: true } } },
  });
}

type ObservationWithRelations = NonNullable<Awaited<ReturnType<typeof findWithRelations>>>;

function serialize(obs: ObservationWithRelations) {
  return {
    id: obs.id,
    logTag: obs.logTag,
    author: { id: obs.author.id, name: obs.author.firstName, photoUrl: obs.author.photoUrl ?? undefined },
    title: obs.title,
    description: obs.description,
    date: obs.date.toISOString().slice(0, 10),
    time: obs.time,
    location: { label: obs.locationLabel, lat: obs.locationLat ?? undefined, lng: obs.locationLng ?? undefined },
    weather: {
      seeing: obs.seeing ?? undefined,
      transparency: obs.transparency ?? undefined,
      cloudCoverPercent: obs.cloudCoverPercent ?? undefined,
      moonPhase: obs.moonPhase ?? undefined,
      temperatureC: obs.temperatureC ?? undefined,
      notes: obs.weatherNotes ?? undefined,
    },
    instrument: obs.instrumentType ? { type: obs.instrumentType, label: obs.instrumentLabel ?? undefined } : undefined,
    skyObjects: obs.skyObjects.map((link) => ({
      id: link.skyObject.id,
      name: link.skyObject.name,
      catalogId: link.skyObject.catalogId || undefined,
      category: link.skyObject.category,
    })),
    photos: obs.photos.map((p) => ({
      id: p.id,
      url: p.url,
      caption: p.caption ?? undefined,
      aiSuggestedObjectNames: p.aiObjectNames,
    })),
    tags: obs.tags,
    notes: obs.notes ?? undefined,
    // Counts and "did I like this" all need the routes that don't exist yet
    // (see root README) — hardcoded rather than silently wrong meanwhile.
    likeCount: 0, // TODO: prisma.like.count({ where: { observationId: obs.id } })
    commentCount: 0, // TODO: prisma.comment.count({ where: { observationId: obs.id } })
    likedByMe: false, // TODO: needs the authenticated caller's id
    createdAt: obs.createdAt.toISOString(),
  };
}

export async function listObservations(filters: ListObservationsFilters, cursor?: string) {
  const observations = await prisma.observation.findMany({
    where: {
      AND: [
        filters.query
          ? {
              OR: [
                { title: { contains: filters.query, mode: 'insensitive' } },
                { description: { contains: filters.query, mode: 'insensitive' } },
              ],
            }
          : {},
        filters.skyObjectId ? { skyObjects: { some: { skyObjectId: filters.skyObjectId } } } : {},
        filters.dateFrom ? { date: { gte: new Date(filters.dateFrom) } } : {},
        filters.dateTo ? { date: { lte: new Date(filters.dateTo) } } : {},
        filters.locationQuery ? { locationLabel: { contains: filters.locationQuery, mode: 'insensitive' } } : {},
      ],
    },
    include: { author: true, photos: true, skyObjects: { include: { skyObject: true } } },
    orderBy: { createdAt: 'desc' },
    take: PAGE_SIZE + 1,
    skip: cursor ? Number(cursor) : 0,
  });

  const hasMore = observations.length > PAGE_SIZE;
  const page = observations.slice(0, PAGE_SIZE);
  const nextCursor = hasMore ? String((cursor ? Number(cursor) : 0) + PAGE_SIZE) : undefined;

  return { items: page.map(serialize), nextCursor };
}

export async function getObservation(id: string) {
  const obs = await findWithRelations(id);
  return obs ? serialize(obs) : null;
}

export async function createObservation(input: CreateObservationData, telegramUser: TelegramAuthedUser) {
  const author = await prisma.user.upsert({
    where: { telegramId: BigInt(telegramUser.id) },
    update: {
      firstName: telegramUser.firstName,
      lastName: telegramUser.lastName,
      username: telegramUser.username,
      photoUrl: telegramUser.photoUrl,
    },
    create: {
      telegramId: BigInt(telegramUser.id),
      firstName: telegramUser.firstName,
      lastName: telegramUser.lastName,
      username: telegramUser.username,
      photoUrl: telegramUser.photoUrl,
    },
  });

  const date = new Date(`${input.date}T00:00:00Z`);
  const logTag = await nextLogTag(date);

  const skyObjectLinks = await Promise.all(
    input.skyObjects.map(async (obj) => {
      // See schema.prisma's SkyObject.catalogId comment: '' not null, so
      // this upsert reliably finds a previously-created row instead of
      // creating a duplicate every time a catalog-less object recurs.
      const catalogId = obj.catalogId ?? '';
      const skyObject = await prisma.skyObject.upsert({
        where: { name_catalogId: { name: obj.name, catalogId } },
        update: {},
        create: { name: obj.name, catalogId, category: obj.category },
      });
      return { skyObjectId: skyObject.id };
    }),
  );

  const created = await prisma.observation.create({
    data: {
      logTag,
      title: input.title,
      description: input.description,
      date,
      time: input.time,
      locationLabel: input.location.label,
      locationLat: input.location.lat,
      locationLng: input.location.lng,
      seeing: input.weather?.seeing,
      transparency: input.weather?.transparency,
      cloudCoverPercent: input.weather?.cloudCoverPercent,
      moonPhase: input.weather?.moonPhase,
      temperatureC: input.weather?.temperatureC,
      weatherNotes: input.weather?.notes,
      instrumentType: input.instrument?.type,
      instrumentLabel: input.instrument?.label,
      notes: input.notes,
      tags: input.tags,
      authorId: author.id,
      photos: { create: input.photos.map((p) => ({ url: p.url, caption: p.caption })) },
      skyObjects: { create: skyObjectLinks },
    },
  });

  return serialize(await findWithRelations(created.id) as ObservationWithRelations);
}
