import { useRef } from 'react';
import { Camera, Sparkles, X } from 'lucide-react';
import { aiService } from '@/services';
import type { Photo } from '@/types';

interface PhotoUploaderProps {
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
}

/**
 * Stores a local object URL per selected file — there's no real upload
 * endpoint yet (see root README, backend "not implemented, by design").
 * Swap the body of `handleFiles` for a real upload call once one exists;
 * everything downstream keeps working off `Photo.url` either way.
 */
export function PhotoUploader({ photos, onChange }: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const newPhotos: Photo[] = Array.from(files).map((file) => ({
      id: `local-${Date.now()}-${file.name}`,
      url: URL.createObjectURL(file),
    }));
    onChange([...photos, ...newPhotos]);
  };

  const suggestObjects = async (photo: Photo) => {
    // Calls the real AIService interface — the mock always resolves to an
    // empty array today, so this is a no-op until a backend vision
    // endpoint exists. No change needed here when it does.
    const suggestions = await aiService.identifySkyObjectsInPhoto(photo.url);
    onChange(
      photos.map((p) => (p.id === photo.id ? { ...p, aiSuggestedObjectNames: suggestions.map((s) => s.name) } : p)),
    );
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {photos.map((photo) => (
          <div key={photo.id} className="relative h-20 w-20">
            <img src={photo.url} alt="" className="h-full w-full rounded-lg object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
              className="absolute -right-1.5 -top-1.5 rounded-full bg-space-void p-0.5 text-star"
              aria-label="Remove photo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => suggestObjects(photo)}
              className="absolute bottom-1 right-1 rounded-full bg-space-void/80 p-1 text-nebula-cool"
              aria-label="Suggest sky objects from this photo"
              title="Suggest sky objects (AI — not yet connected)"
            >
              <Sparkles className="h-3 w-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-space-line text-star-dim"
        >
          <Camera className="h-5 w-5" />
          <span className="text-[10px]">Add photo</span>
        </button>
      </div>

      <input ref={inputRef} type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} className="hidden" />
    </div>
  );
}
