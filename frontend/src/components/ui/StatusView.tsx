import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Telescope, AlertCircle } from 'lucide-react';

interface StatusViewProps {
  state: 'loading' | 'empty' | 'error';
  title: string;
  description?: string;
  action?: ReactNode;
}

/**
 * One component for the three non-content states a list or detail view can
 * be in, instead of every screen writing its own spinner / empty card /
 * error banner. Copy passed in from call sites should read as an invitation
 * to act ("Log your first observation") rather than a generic system
 * message ("No data") — see root README > Design.
 */
export function StatusView({ state, title, description, action }: StatusViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-3 px-8 py-16 text-center"
    >
      {state === 'loading' && (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-space-line border-t-nebula-warm" />
      )}
      {state === 'empty' && <Telescope className="h-8 w-8 text-star-dim" strokeWidth={1.5} />}
      {state === 'error' && <AlertCircle className="h-8 w-8 text-danger" strokeWidth={1.5} />}

      <h3 className="font-display text-lg text-star">{title}</h3>
      {description && <p className="max-w-xs text-sm text-star-dim">{description}</p>}
      {action}
    </motion.div>
  );
}
