import { useEffect, useState } from 'react';

export type Route = '/' | '/momorbs' | '/muzztune' | '/makayllion' | '/momoguessr';

const VALID_ROUTES: Route[] = ['/', '/momorbs', '/muzztune', '/makayllion', '/momoguessr'];

export function parseRoute(hash: string): Route {
  const cleaned = hash.replace(/^#/, '').split('?')[0] || '/';
  const normalized = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  if (VALID_ROUTES.includes(normalized as Route)) {
    return normalized as Route;
  }
  return '/';
}

export function navigate(route: Route) {
  window.location.hash = `#${route}`;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));

  useEffect(() => {
    const onHash = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route;
}
