'use client';

import { useLayoutEffect } from 'react';

/**
 * Opens a project at its top. Clicking a row in the list keeps the list's scroll
 * position on some navigations, so the project could open part-way down. This
 * runs before the first paint, so the reader never sees the scrolled view.
 *
 * A URL with a hash (for example `#blockers` from the "Blocked on" link) is
 * left alone, because the browser is already scrolling to that anchor.
 */
export function ScrollToTop() {
  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, []);

  return null;
}
