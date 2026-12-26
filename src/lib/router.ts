// A small hash router, so every page has its own link and the browser back button works.
import { useEffect, useState } from 'react';

export type Page = 'dashboard' | 'orders' | 'buyers' | 'production' | 'quality';
export type Route = { page: Page; orderId?: string };

export const links = {
  page: (page: Page) => `#/${page}`,
  order: (id: string) => `#/orders/${encodeURIComponent(id)}`,
};

const PAGES: Page[] = ['dashboard', 'orders', 'buyers', 'production', 'quality'];

// A badly encoded link (such as #/x/%) should open a normal page, not crash the app.
function decode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function parse(hash: string): Route {
  const [page, id] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'orders' && id) return { page: 'orders', orderId: decode(id) };
  return { page: PAGES.includes(page as Page) ? (page as Page) : 'dashboard' };
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo({ top: 0 });
      // Move keyboard and screen reader focus to the new page's heading.
      requestAnimationFrame(() => document.getElementById('page-title')?.focus({ preventScroll: true }));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}
