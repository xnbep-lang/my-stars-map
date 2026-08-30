import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { COMMON_SKY_OBJECTS } from '@/data/skyObjects';
import { Badge } from '@/components/ui/Badge';
import type { SkyObject } from '@/types';

interface SkyObjectPickerProps {
  selected: SkyObject[];
  onChange: (objects: SkyObject[]) => void;
}

/**
 * Multi-select from a common-object catalog, plus free text for anything
 * not listed — most real observation logs mix well-known and obscure
 * targets, so a closed list alone would frustrate the exact people keeping
 * detailed logs.
 */
export function SkyObjectPicker({ selected, onChange }: SkyObjectPickerProps) {
  const [customName, setCustomName] = useState('');

  const toggle = (obj: SkyObject) => {
    const exists = selected.some((o) => o.id === obj.id);
    onChange(exists ? selected.filter((o) => o.id !== obj.id) : [...selected, obj]);
  };

  const addCustom = () => {
    const name = customName.trim();
    if (!name) return;
    const custom: SkyObject = { id: `custom-${name.toLowerCase().replace(/\s+/g, '-')}`, name, category: 'other' };
    if (selected.some((o) => o.id === custom.id)) return;
    onChange([...selected, custom]);
    setCustomName('');
  };

  return (
    <div>
      {selected.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {selected.map((obj) => (
            <Badge key={obj.id} variant="cool">
              {obj.catalogId ?? obj.name}
              <button type="button" onClick={() => toggle(obj)} aria-label={`Remove ${obj.name}`}>
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {COMMON_SKY_OBJECTS.filter((o) => !selected.some((s) => s.id === o.id)).map((obj) => (
          <button
            key={obj.id}
            type="button"
            onClick={() => toggle(obj)}
            className="rounded-full border border-space-line px-2.5 py-1 text-xs text-star-dim active:bg-space-deep"
          >
            {obj.catalogId ?? obj.name}
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center gap-2">
        <input
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Not listed? Type a name…"
          className="min-w-0 flex-1 rounded-lg border border-space-line bg-space-deep px-3 py-2 text-sm text-star placeholder:text-star-dim focus:outline-none focus:border-nebula-cool/50"
        />
        <button
          type="button"
          onClick={addCustom}
          className="shrink-0 rounded-lg border border-space-line p-2 text-star-dim"
          aria-label="Add custom sky object"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
