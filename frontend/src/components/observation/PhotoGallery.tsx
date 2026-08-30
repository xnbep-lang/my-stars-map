import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { Photo } from '@/types';

interface PhotoGalleryProps {
  photos: Photo[];
}

/**
 * Horizontally-scrolling photo strip that opens a full-screen lightbox on
 * tap. Used only on the detail page — the feed card shows just the first
 * photo as a thumbnail, so this doesn't duplicate that logic.
 */
export function PhotoGallery({ photos }: PhotoGalleryProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (photos.length === 0) return null;

  return (
    <>
      <div className="scroll-thin flex snap-x gap-2 overflow-x-auto px-4 pb-1">
        {photos.map((photo, i) => (
          <img
            key={photo.id}
            src={photo.url}
            alt={photo.caption ?? ''}
            onClick={() => setOpenIndex(i)}
            className="h-56 w-56 shrink-0 snap-start rounded-xl object-cover"
          />
        ))}
      </div>

      <AnimatePresence>
        {openIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenIndex(null)}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-space-void/95 p-4"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(null)}
              className="absolute right-4 top-4 text-star-dim"
              aria-label="Close photo"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={photos[openIndex].url}
              alt={photos[openIndex].caption ?? ''}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />
            {photos[openIndex].caption && (
              <p className="mt-3 max-w-sm text-center text-sm text-star-dim">{photos[openIndex].caption}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
