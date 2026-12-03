import { useSyncExternalStore } from 'react'

export const ROUTES = [
  'overview', 'smart-control', 'automation', 'energy', 'safety',
  'planner', 'expand', 'care', 'community', 'reuse',
  'my-home', 'preferences',
] as const
export type Route = (typeof ROUTES)[number]

const read = (): Route => {
  const h = (typeof window !== 'undefined' ? window.location.hash : '').replace(/^#\/?/, '')
  return (ROUTES as readonly string[]).includes(h) ? (h as Route) : 'overview'
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export const useRoute = () => useSyncExternalStore(subscribe, read, () => 'overview' as Route)

export function navigate(r: Route | string) {
  if (window.location.hash !== `#${r}`) window.location.hash = r
  window.scrollTo({ top: 0 })
  document.getElementById('main-scroll')?.scrollTo({ top: 0 })
}
