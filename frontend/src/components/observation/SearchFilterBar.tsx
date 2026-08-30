import { useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { COMMON_SKY_OBJECTS } from '@/data/skyObjects';
import { cn } from '@/lib/utils';
import type { ObservationFilters } from '@/types';

interface SearchFilterBarProps {
  filters: ObservationFilters;
  onChange: (filters: ObservationFilters) => void;
}

/**
 * Search text plus a sky-object filter. Date/location filters share the
 * same `filters` object and `onChange` contract, so adding a date-range
 * control later extends this component's API instead of rewriting it.
 */
export function SearchFilterBar({ filters, onChange }: SearchFilterBarProps) {
  const [showObjectPicker, setShowObjectPicker] = useState(false);
  const activeObject = COMMON_SKY_OBJECTS.find((o) => o.id === filters.skyObjectId);

  return (
    <div className="px-4 pb-3 pt-2">
      <div className="flex items-center gap-2 rounded-full border border-space-line bg-space-deep px-3 py-2">
        <Search className="h-4 w-4 shrink-0 text-star-dim" />
        <input
          value={filters.query ?? ''}
          onChange={(e) => onChange({ ...filters, query: e.target.value || undefined })}
          placeholder="Search titles, notes, tags…"
          className="w-full bg-transparent text-sm text-star placeholder:text-star-dim focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setShowObjectPicker((v) => !v)}
          className={cn('shrink-0 rounded-full p-1', activeObject ? 'text-nebula-cool' : 'text-star-dim')}
          aria-label="Filter by sky object"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {activeObject && (
        <button
          type="button"
          onClick={() => onChange({ ...filters, skyObjectId: undefined })}
          className="mt-2 inline-flex items-center gap-1 rounded-full border border-nebula-cool/30 bg-nebula-cool/10 px-2.5 py-1 text-xs text-nebula-cool"
        >
          {activeObject.catalogId ?? activeObject.name}
          <X className="h-3 w-3" />
        </button>
      )}

      {showObjectPicker && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {COMMON_SKY_OBJECTS.map((obj) => (
            <button
              key={obj.id}
              type="button"
              onClick={() => {
                onChange({ ...filters, skyObjectId: obj.id === filters.skyObjectId ? undefined : obj.id });
                setShowObjectPicker(false);
              }}
              className="rounded-full border border-space-line px-2.5 py-1 text-xs text-star-dim active:bg-space-deep"
            >
              {obj.catalogId ?? obj.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
