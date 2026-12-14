'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

/**
 * A floating button in the top-left of the content area that goes back to the
 * previous page. It sits below the header and just right of the sidebar on
 * large screens, so it never covers the sidebar.
 *
 * When the tab has no history (a page opened directly from a link), it goes to
 * `fallbackHref` instead, so the button always does something useful.
 */
export function BackButton({ fallbackHref }: { fallbackHref: string }) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={goBack}
      aria-label="Back to previous page"
      className="border-line bg-surface-1 text-muted hover:text-ink hover:border-line-strong shadow-raised top-18 fixed left-4 z-40 grid size-10 place-items-center rounded-full border transition-colors lg:left-64"
    >
      <ArrowLeft className="size-4" />
    </button>
  );
}
