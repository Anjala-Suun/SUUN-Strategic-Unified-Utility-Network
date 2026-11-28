export const HANGAR = [
  {
    slug: "prospector",
    wikiSlug: "misc-prospector",
    matrixName: "Prospector",
    concept: false,
    family: "mining",
  },
  {
    slug: "arrastra",
    wikiSlug: null,
    matrixName: "Arrastra",
    concept: true,
    family: "mining",
  },
  {
    slug: "vulture",
    wikiSlug: "drak-vulture",
    matrixName: "Vulture",
    concept: false,
    family: "salvage",
  },
  {
    slug: "raft",
    wikiSlug: "argo-raft",
    matrixName: "RAFT",
    concept: false,
    family: "cargo",
  },
  {
    slug: "srv",
    wikiSlug: "argo-srv",
    matrixName: "SRV",
    concept: false,
    family: "recovery",
  },
  {
    slug: "vulcan",
    wikiSlug: null,
    matrixName: "Vulcan",
    concept: true,
    family: "repair",
  },
] as const

export type HangarSlug = (typeof HANGAR)[number]["slug"]

export function hangarShip(slug: string) {
  return HANGAR.find((ship) => ship.slug === slug) ?? null
}
