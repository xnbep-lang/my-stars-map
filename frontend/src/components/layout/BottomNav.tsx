import { NavLink } from 'react-router-dom';
import { Compass, Plus, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const ITEMS = [
  { to: '/', label: 'Feed', icon: Compass, end: true },
  { to: '/new', label: 'Log', icon: Plus, end: false },
  { to: '/profile', label: 'Profile', icon: User, end: false },
] as const;

/** Fixed bottom tab bar, padded above the safe-area inset so it doesn't
 *  crowd the device's home indicator. */
export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-space-line bg-space-void/90 backdrop-blur">
      <div
        className="mx-auto flex max-w-md items-center justify-around py-2"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 8px)' }}
      >
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn('flex flex-col items-center gap-0.5 px-4 py-1 text-xs', isActive ? 'text-nebula-warm' : 'text-star-dim')
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
