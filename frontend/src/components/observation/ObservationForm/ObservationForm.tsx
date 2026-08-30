import { useState, type ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { PhotoUploader } from './PhotoUploader';
import { SkyObjectPicker } from './SkyObjectPicker';
import { TagInput } from './TagInput';
import { aiService } from '@/services';
import type {
  Instrument,
  InstrumentType,
  MoonPhase,
  ObservationInput,
  SeeingCondition,
  TransparencyCondition,
} from '@/types';

interface ObservationFormProps {
  initial?: ObservationInput;
  onSubmit: (input: ObservationInput) => void;
  isSubmitting: boolean;
  submitLabel?: string;
}

const SEEING_OPTIONS: SeeingCondition[] = ['excellent', 'good', 'fair', 'poor'];
const TRANSPARENCY_OPTIONS: TransparencyCondition[] = ['excellent', 'good', 'fair', 'poor'];
const MOON_PHASES: MoonPhase[] = [
  'new',
  'waxing-crescent',
  'first-quarter',
  'waxing-gibbous',
  'full',
  'waning-gibbous',
  'last-quarter',
  'waning-crescent',
];
const INSTRUMENT_TYPES: InstrumentType[] = ['naked-eye', 'binoculars', 'telescope', 'camera', 'other'];

function emptyDraft(): ObservationInput {
  const now = new Date();
  return {
    title: '',
    description: '',
    date: now.toISOString().slice(0, 10),
    time: now.toTimeString().slice(0, 5),
    location: { label: '' },
    weather: {},
    instrument: { type: 'naked-eye' },
    skyObjects: [],
    photos: [],
    tags: [],
    notes: '',
  };
}

const labelize = (value: string) => value.replace(/-/g, ' ');

const inputClass =
  'w-full rounded-lg border border-space-line bg-space-deep px-3 py-2 text-sm text-star placeholder:text-star-dim focus:outline-none focus:border-nebula-cool/50';

function chipClass(active: boolean) {
  return `rounded-full border px-2.5 py-1 text-xs ${
    active ? 'border-nebula-warm/40 bg-nebula-warm/10 text-nebula-warm' : 'border-space-line text-star-dim'
  }`;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-star-dim">{label}</label>
      {children}
    </div>
  );
}

function LabeledSelect<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value?: T;
  options: T[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs text-star-dim">{label}</label>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
        <option value="" disabled>
          Select…
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {labelize(opt)}
          </option>
        ))}
      </select>
    </div>
  );
}

export function ObservationForm({ initial, onSubmit, isSubmitting, submitLabel = 'Log observation' }: ObservationFormProps) {
  const [draft, setDraft] = useState<ObservationInput>(initial ?? emptyDraft());
  const [summarizing, setSummarizing] = useState(false);

  const update = <K extends keyof ObservationInput>(key: K, value: ObservationInput[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const updateWeather = (patch: Partial<NonNullable<ObservationInput['weather']>>) =>
    setDraft((d) => ({ ...d, weather: { ...d.weather, ...patch } }));

  const updateInstrument = (patch: Partial<Instrument>) =>
    setDraft((d) => ({ ...d, instrument: { type: 'naked-eye', ...d.instrument, ...patch } }));

  const summarizeNotes = async () => {
    if (!draft.notes) return;
    setSummarizing(true);
    try {
      // Always resolves to '' today (see mockAIService.ts) — this exercises
      // the real call path so a future backend endpoint is the only change.
      const summary = await aiService.summarizeNotes(draft.notes);
      if (summary) update('notes', summary);
    } finally {
      setSummarizing(false);
    }
  };

  const canSubmit = draft.title.trim().length > 0 && draft.location.label.trim().length > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit(draft);
      }}
      className="flex flex-col gap-5 px-4 pb-8"
    >
      <Field label="Title">
        <input
          value={draft.title}
          onChange={(e) => update('title', e.target.value)}
          placeholder="What did you see?"
          className={inputClass}
          required
        />
      </Field>

      <Field label="Description">
        <textarea
          value={draft.description}
          onChange={(e) => update('description', e.target.value)}
          rows={3}
          placeholder="What made this observation worth logging?"
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Date">
          <input type="date" value={draft.date} onChange={(e) => update('date', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Time">
          <input type="time" value={draft.time} onChange={(e) => update('time', e.target.value)} className={inputClass} />
        </Field>
      </div>

      <Field label="Location">
        <input
          value={draft.location.label}
          onChange={(e) => update('location', { ...draft.location, label: e.target.value })}
          placeholder="e.g. Backyard, Flagstaff AZ"
          className={inputClass}
          required
        />
      </Field>

      <Field label="Instrument">
        <div className="flex flex-wrap gap-1.5">
          {INSTRUMENT_TYPES.map((type) => (
            <button key={type} type="button" onClick={() => updateInstrument({ type })} className={chipClass(draft.instrument?.type === type)}>
              {labelize(type)}
            </button>
          ))}
        </div>
        {draft.instrument?.type !== 'naked-eye' && (
          <input
            value={draft.instrument?.label ?? ''}
            onChange={(e) => updateInstrument({ label: e.target.value })}
            placeholder='e.g. 8" Dobsonian'
            className={`${inputClass} mt-2`}
          />
        )}
      </Field>

      <Field label="Sky objects">
        <SkyObjectPicker selected={draft.skyObjects} onChange={(skyObjects) => update('skyObjects', skyObjects)} />
      </Field>

      <Field label="Photos">
        <PhotoUploader photos={draft.photos} onChange={(photos) => update('photos', photos)} />
      </Field>

      <Field label="Sky conditions">
        <div className="grid grid-cols-2 gap-3">
          <LabeledSelect label="Seeing" value={draft.weather?.seeing} options={SEEING_OPTIONS} onChange={(v) => updateWeather({ seeing: v })} />
          <LabeledSelect
            label="Transparency"
            value={draft.weather?.transparency}
            options={TRANSPARENCY_OPTIONS}
            onChange={(v) => updateWeather({ transparency: v })}
          />
          <LabeledSelect label="Moon phase" value={draft.weather?.moonPhase} options={MOON_PHASES} onChange={(v) => updateWeather({ moonPhase: v })} />
          <div>
            <label className="mb-1 block text-xs text-star-dim">Temp (°C)</label>
            <input
              type="number"
              value={draft.weather?.temperatureC ?? ''}
              onChange={(e) => updateWeather({ temperatureC: e.target.value ? Number(e.target.value) : undefined })}
              className={inputClass}
            />
          </div>
        </div>
      </Field>

      <Field label="Tags">
        <TagInput tags={draft.tags} onChange={(tags) => update('tags', tags)} />
      </Field>

      <Field label="Notes">
        <textarea
          value={draft.notes ?? ''}
          onChange={(e) => update('notes', e.target.value)}
          rows={3}
          placeholder="Anything to remember for next time?"
          className={inputClass}
        />
        <button
          type="button"
          onClick={summarizeNotes}
          disabled={!draft.notes || summarizing}
          className="mt-2 flex items-center gap-1.5 text-xs text-nebula-cool disabled:opacity-40"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {summarizing ? 'Summarizing…' : 'Tidy up with AI'}
        </button>
      </Field>

      <button
        type="submit"
        disabled={!canSubmit || isSubmitting}
        className="rounded-full bg-nebula-warm py-3 text-sm font-medium text-space-void disabled:opacity-40"
      >
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
