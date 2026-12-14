'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

/**
 * A back button for the header bar, beside the search box. It goes back to the
 * previous page.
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
      className="border-line bg-surface-1 text-muted hover:text-ink hover:border-line-strong grid size-9 shrink-0 place-items-center rounded-full border transition-colors"
    >
      <ArrowLeft className="size-4" />
    </button>
  );
}
