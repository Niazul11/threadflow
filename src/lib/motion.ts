// The few moving parts that need JavaScript. The rest are CSS animations in index.css.
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export const reducedMotion = () => document.documentElement.dataset.motion === 'reduce';

// Fades from one page to the next. Browsers without view transitions just change the page.
export function changePage(update: () => void) {
  const now = () => flushSync(update);
  if (!document.startViewTransition || reducedMotion()) return now();
  // "ready" fails when the animation is skipped, for example in a hidden tab. The page still changes.
  document.startViewTransition(now).ready.catch(() => {});
}

// Counts up to a number when it first appears, and from the old number when it changes.
export function useCountUp(value: number, duration = 1100) {
  const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));

  useEffect(() => {
    if (reducedMotion()) return setShown(value);
    const from = shown;
    let start = 0;
    let frame = requestAnimationFrame(function step(now) {
      start ||= now;
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return shown;
}
