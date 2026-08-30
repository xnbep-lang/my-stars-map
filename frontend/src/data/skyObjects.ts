import type { SkyObject } from '@/types';

/**
 * A starter catalog for the sky-object picker — deliberately small and
 * beginner-friendly (naked-eye/binocular targets) rather than exhaustive.
 * The picker (see components/observation/ObservationForm/SkyObjectPicker.tsx)
 * also accepts free-text entries for anything not listed here, so this list
 * is a convenience, not a constraint.
 */
export const COMMON_SKY_OBJECTS: SkyObject[] = [
  { id: 'moon', name: 'The Moon', category: 'moon' },
  { id: 'mercury', name: 'Mercury', category: 'planet' },
  { id: 'venus', name: 'Venus', category: 'planet' },
  { id: 'mars', name: 'Mars', category: 'planet' },
  { id: 'jupiter', name: 'Jupiter', category: 'planet' },
  { id: 'saturn', name: 'Saturn', category: 'planet' },
  { id: 'm31', name: 'Andromeda Galaxy', catalogId: 'M31', category: 'galaxy' },
  { id: 'm42', name: 'Orion Nebula', catalogId: 'M42', category: 'nebula' },
  { id: 'm45', name: 'The Pleiades', catalogId: 'M45', category: 'cluster' },
  { id: 'm13', name: 'Hercules Cluster', catalogId: 'M13', category: 'cluster' },
  { id: 'm57', name: 'Ring Nebula', catalogId: 'M57', category: 'nebula' },
  { id: 'iss', name: 'International Space Station', category: 'other' },
];
