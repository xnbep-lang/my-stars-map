import type {
  Author,
  Comment,
  Observation,
  ObservationFilters,
  ObservationInput,
  Page,
} from '@/types';
import type { ObservationService } from './types';

// Simulated network latency so loading states are actually visible during
// development, instead of resolving instantly and hiding bugs in the UI's
// loading branch.
const LATENCY_MS = 350;
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

const PAGE_SIZE = 10;

const AUTHORS = {
  you: { id: 'you', name: 'You' } satisfies Author,
  mara: { id: 'mara', name: 'Mara Ellison' } satisfies Author,
  divit: { id: 'divit', name: 'Divit Rao' } satisfies Author,
} as const;

/** "2026-08" + a per-month sequence letter, e.g. "26-08A". See README > Design. */
function makeLogTag(date: string, indexInMonth: number): string {
  const [yyyy, mm] = date.split('-');
  const letter = String.fromCharCode('A'.charCodeAt(0) + indexInMonth);
  return `${yyyy.slice(2)}-${mm}${letter}`;
}

let observations: Observation[] = [
  {
    id: 'obs-1',
    logTag: '26-08A',
    author: AUTHORS.mara,
    title: "Saturn's rings, finally sharp",
    description:
      'First night the seeing actually cooperated. The Cassini division was clearly visible at 200x — been chasing this view for three weeks.',
    date: '2026-08-24',
    time: '22:15',
    location: { label: 'Backyard, Flagstaff AZ' },
    weather: {
      seeing: 'excellent',
      transparency: 'good',
      cloudCoverPercent: 5,
      moonPhase: 'waning-crescent',
      temperatureC: 14,
    },
    instrument: { type: 'telescope', label: '8" Dobsonian' },
    skyObjects: [{ id: 'saturn', name: 'Saturn', category: 'planet' }],
    photos: [{ id: 'p1', url: 'https://picsum.photos/seed/saturn-obs/800/600', caption: 'Eyepiece projection, 12mm' }],
    tags: ['planetary', 'first-light'],
    notes: 'Try a 2x barlow next time the seeing is this good.',
    likeCount: 12,
    commentCount: 2,
    likedByMe: true,
    createdAt: '2026-08-24T22:40:00Z',
  },
  {
    id: 'obs-2',
    logTag: '26-08B',
    author: AUTHORS.you,
    title: 'Andromeda with binoculars',
    description:
      'Drove out past the county line to get away from the glow of town. M31 was an obvious smudge naked-eye, and the core plus both dust lanes showed up clearly in the 10x50s.',
    date: '2026-08-26',
    time: '21:50',
    location: { label: 'County Road 12 pullout' },
    weather: { seeing: 'good', transparency: 'excellent', cloudCoverPercent: 0, moonPhase: 'new', temperatureC: 18 },
    instrument: { type: 'binoculars', label: '10x50' },
    skyObjects: [{ id: 'm31', name: 'Andromeda Galaxy', catalogId: 'M31', category: 'galaxy' }],
    photos: [],
    tags: ['dark-sky', 'binocular'],
    notes: 'Worth the drive. Bring a chair next time — neck got tired.',
    likeCount: 7,
    commentCount: 1,
    likedByMe: false,
    createdAt: '2026-08-26T22:10:00Z',
  },
  {
    id: 'obs-3',
    logTag: '26-08C',
    author: AUTHORS.divit,
    title: 'Quick pass at the Pleiades',
    description: 'Only had ten minutes before clouds rolled in, but the Seven Sisters looked crisp naked-eye.',
    date: '2026-08-27',
    time: '20:30',
    location: { label: 'Apartment balcony, Austin TX' },
    weather: { seeing: 'fair', transparency: 'fair', cloudCoverPercent: 40, moonPhase: 'first-quarter' },
    instrument: { type: 'naked-eye' },
    skyObjects: [{ id: 'm45', name: 'The Pleiades', catalogId: 'M45', category: 'cluster' }],
    photos: [],
    tags: ['quick-look'],
    likeCount: 3,
    commentCount: 0,
    likedByMe: false,
    createdAt: '2026-08-27T20:45:00Z',
  },
  {
    id: 'obs-4',
    logTag: '26-07A',
    author: AUTHORS.mara,
    title: 'Orion Nebula through the 8-inch',
    description:
      'Trapezium fully resolved, all four stars steady. The surrounding nebulosity had real structure tonight instead of the usual faint smudge — best view I\u2019ve had of M42.',
    date: '2026-07-30',
    time: '23:05',
    location: { label: 'Backyard, Flagstaff AZ' },
    weather: { seeing: 'excellent', transparency: 'excellent', cloudCoverPercent: 0, moonPhase: 'waning-gibbous', temperatureC: 11 },
    instrument: { type: 'telescope', label: '8" Dobsonian' },
    skyObjects: [{ id: 'm42', name: 'Orion Nebula', catalogId: 'M42', category: 'nebula' }],
    photos: [{ id: 'p2', url: 'https://picsum.photos/seed/orion-obs/800/600' }],
    tags: ['deep-sky', 'personal-best'],
    notes: 'Log the exact eyepiece combo next time — think it was the 8mm + UHC filter.',
    likeCount: 19,
    commentCount: 3,
    likedByMe: true,
    createdAt: '2026-07-30T23:30:00Z',
  },
];

let comments: Comment[] = [
  {
    id: 'c1',
    observationId: 'obs-1',
    author: AUTHORS.you,
    text: 'That aperture is doing serious work. What eyepiece?',
    createdAt: '2026-08-24T23:00:00Z',
  },
  {
    id: 'c2',
    observationId: 'obs-1',
    author: AUTHORS.divit,
    text: 'Flagstaff skies are unfair honestly',
    createdAt: '2026-08-25T02:15:00Z',
  },
  {
    id: 'c3',
    observationId: 'obs-2',
    author: AUTHORS.mara,
    text: 'The drive is always worth it for M31. Nice log.',
    createdAt: '2026-08-26T23:00:00Z',
  },
  {
    id: 'c4',
    observationId: 'obs-4',
    author: AUTHORS.you,
    text: 'Best M42 photo I\u2019ve seen from a Dob, honestly.',
    createdAt: '2026-07-31T01:00:00Z',
  },
  {
    id: 'c5',
    observationId: 'obs-4',
    author: AUTHORS.divit,
    text: 'Agreed on the UHC filter — makes a real difference on this target.',
    createdAt: '2026-07-31T03:20:00Z',
  },
  {
    id: 'c6',
    observationId: 'obs-4',
    author: AUTHORS.mara,
    text: 'Thanks both — writing the eyepiece combo down before I forget again.',
    createdAt: '2026-07-31T12:00:00Z',
  },
];

let nextIdNumber = observations.length + 1;

function matchesFilters(obs: Observation, filters: ObservationFilters): boolean {
  if (filters.query) {
    const q = filters.query.toLowerCase();
    const haystack = [obs.title, obs.description, ...obs.tags].join(' ').toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  if (filters.skyObjectId && !obs.skyObjects.some((o) => o.id === filters.skyObjectId)) {
    return false;
  }
  if (filters.dateFrom && obs.date < filters.dateFrom) return false;
  if (filters.dateTo && obs.date > filters.dateTo) return false;
  if (filters.locationQuery) {
    if (!obs.location.label.toLowerCase().includes(filters.locationQuery.toLowerCase())) return false;
  }
  return true;
}

export const mockObservationService: ObservationService = {
  async list(filters, cursor) {
    await delay();

    const sorted = [...observations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const filtered = sorted.filter((o) => matchesFilters(o, filters));

    const start = cursor ? Number(cursor) : 0;
    const page = filtered.slice(start, start + PAGE_SIZE);
    const nextCursor = start + PAGE_SIZE < filtered.length ? String(start + PAGE_SIZE) : undefined;

    return { items: page, nextCursor };
  },

  async getById(id) {
    await delay();
    return observations.find((o) => o.id === id) ?? null;
  },

  async create(input) {
    await delay();

    const indexInMonth = observations.filter((o) => o.date.slice(0, 7) === input.date.slice(0, 7)).length;

    const created: Observation = {
      ...input,
      id: `obs-${nextIdNumber++}`,
      logTag: makeLogTag(input.date, indexInMonth),
      author: AUTHORS.you,
      likeCount: 0,
      commentCount: 0,
      likedByMe: false,
      createdAt: new Date().toISOString(),
    };

    observations = [created, ...observations];
    return created;
  },

  async update(id, input) {
    await delay();

    const existing = observations.find((o) => o.id === id);
    if (!existing) throw new Error(`Observation ${id} not found`);

    const updated: Observation = { ...existing, ...input };
    observations = observations.map((o) => (o.id === id ? updated : o));
    return updated;
  },

  async remove(id) {
    await delay();
    observations = observations.filter((o) => o.id !== id);
    comments = comments.filter((c) => c.observationId !== id);
  },

  async setLiked(id, liked) {
    await delay();
    observations = observations.map((o) => {
      if (o.id !== id || o.likedByMe === liked) return o;
      return { ...o, likedByMe: liked, likeCount: o.likeCount + (liked ? 1 : -1) };
    });
  },

  async listComments(observationId) {
    await delay();
    return comments
      .filter((c) => c.observationId === observationId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },

  async addComment(observationId, text) {
    await delay();

    const created: Comment = {
      id: `c${comments.length + 1}-${Date.now()}`,
      observationId,
      author: AUTHORS.you,
      text,
      createdAt: new Date().toISOString(),
    };

    comments = [...comments, created];
    observations = observations.map((o) =>
      o.id === observationId ? { ...o, commentCount: o.commentCount + 1 } : o,
    );

    return created;
  },
};
