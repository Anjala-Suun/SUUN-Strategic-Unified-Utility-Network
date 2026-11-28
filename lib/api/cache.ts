/** Server fetch lifetimes. Org and roster follow the SC API's own 6-hour cache. */
export const CACHE_SECONDS = {
  status: 60 * 15,
  org: 60 * 60 * 6,
  roster: 60 * 60 * 6,
  reference: 60 * 60 * 24,
} as const
