'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '@relay/ui';

/**
 * A floating button in the bottom-right corner that jumps back to the top of
 * the page. It appears once the page has been scrolled, so short pages stay
 * uncluttered, and it is placed at the bottom so it is reachable from anywhere
 * on a long list without scrolling back up first.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 240);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        'border-line bg-surface-1 text-muted hover:text-ink hover:border-line-strong shadow-raised fixed bottom-5 right-5 z-40 grid size-10 place-items-center rounded-full border transition-all duration-200',
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0',
      )}
    >
      <ArrowUp className="size-4" />
    </button>
  );
}
