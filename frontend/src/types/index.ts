/**
 * Domain types for My Stars Map.
 *
 * This file is the single source of truth for what an "Observation" (etc.)
 * looks like on the frontend. The mock service layer implements these shapes
 * today; a real API will return the same shapes later. Components should
 * import from here rather than redeclaring their own versions of these
 * types, which is how field lists drift out of sync in bigger apps.
 */

export interface TelegramUser {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  photoUrl?: string;
}

export type SeeingCondition = 'excellent' | 'good' | 'fair' | 'poor';
export type TransparencyCondition = 'excellent' | 'good' | 'fair' | 'poor';

export type MoonPhase =
  | 'new'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

export interface WeatherConditions {
  /** Atmospheric steadiness — how much a telescope image "boils." */
  seeing?: SeeingCondition;
  /** Sky clarity — how much haze/light pollution mutes faint objects. */
  transparency?: TransparencyCondition;
  cloudCoverPercent?: number;
  moonPhase?: MoonPhase;
  temperatureC?: number;
  notes?: string;
}

export type InstrumentType = 'naked-eye' | 'binoculars' | 'telescope' | 'camera' | 'other';

export interface Instrument {
  type: InstrumentType;
  /** Free-text model/aperture, e.g. `8" Dobsonian` or `10x50`. Optional for naked-eye. */
  label?: string;
}

export type SkyObjectCategory =
  | 'planet'
  | 'moon'
  | 'star'
  | 'galaxy'
  | 'nebula'
  | 'cluster'
  | 'comet'
  | 'other';

export interface SkyObject {
  id: string;
  /** Common name, e.g. "Andromeda Galaxy". */
  name: string;
  /** Catalog designation, e.g. "M31" — rendered in the mono/data typeface. */
  catalogId?: string;
  category: SkyObjectCategory;
}

export interface Location {
  /** Human-entered, e.g. "Backyard, Marfa TX". Free text on purpose — most
   *  observers don't know or want to share exact coordinates. */
  label: string;
  lat?: number;
  lng?: number;
}

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  /** Populated by AIService.identifySkyObjectsInPhoto(); empty until then. */
  aiSuggestedObjectNames?: string[];
}

export interface Author {
  id: string;
  name: string;
  photoUrl?: string;
}

export interface Observation {
  id: string;
  /** Sequential display tag, e.g. "26-08A" — see components/observation/LogTag.tsx. */
  logTag: string;
  author: Author;
  title: string;
  description: string;
  /** ISO date, "YYYY-MM-DD". */
  date: string;
  /** 24h "HH:mm". */
  time: string;
  location: Location;
  weather?: WeatherConditions;
  instrument?: Instrument;
  skyObjects: SkyObject[];
  photos: Photo[];
  tags: string[];
  notes?: string;
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  /** ISO datetime. */
  createdAt: string;
}

export interface Comment {
  id: string;
  observationId: string;
  author: Author;
  text: string;
  createdAt: string;
}

export interface ObservationFilters {
  query?: string;
  skyObjectId?: string;
  dateFrom?: string;
  dateTo?: string;
  locationQuery?: string;
}

/** Everything needed to create or edit an observation — no id/author/counts. */
export type ObservationInput = Omit<
  Observation,
  'id' | 'logTag' | 'author' | 'likeCount' | 'commentCount' | 'likedByMe' | 'createdAt'
>;

export interface Page<T> {
  items: T[];
  nextCursor?: string;
}
