import type { ReactNode } from 'react';
import { StarfieldBackground } from './StarfieldBackground';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: ReactNode;
}

/** Persistent chrome around every page: the starfield background, the
 *  scrollable content area, and the bottom tab bar. Individual pages own
 *  their own header content and back-button wiring. */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative h-screen">
      <StarfieldBackground />
      <main className="scroll-thin h-full overflow-y-auto pb-20">{children}</main>
      <BottomNav />
    </div>
  );
}
