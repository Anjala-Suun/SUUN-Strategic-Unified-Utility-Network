/** Concept figures that have a published source. Unpublished numbers stay TBA. */

export type SourcedSpec = {
  label: string
  value: string
  concept: boolean
  source: string
}

export type RepairGear = {
  name: string
  quantity: string
  role: string
  stats: string
  source: string
}

export const ARRASTRA_SPECS: SourcedSpec[] = [
  {
    label: "Mining lasers",
    value: "3× remote, Size 3",
    concept: true,
    source: "RSI brochure utility mount lists 3 remote mining lasers. The 8 Dec 2023 Q&A describes them as Size 3 and not bespoke.",
  },
  {
    label: "Module slots",
    value: "TBA",
    concept: true,
    source: "Neither the brochure nor the Q&A states how many mining modules a laser accepts.",
  },
  {
    label: "Tractor",
    value: "1× remote. Size TBA",
    concept: true,
    source: "RSI brochure lists one remote tractor beam and does not give its size.",
  },
  {
    label: "Turrets",
    value: "Sources disagree",
    concept: true,
    source:
      "The brochure prints “3× S3 Remote Turret: 4× S3”. starcitizen.tools lists both 4× S3 quad turrets and 3× S3 remote turrets. This page does not pick one count.",
  },
]

export const VULCAN_SPECS: SourcedSpec[] = [
  {
    label: "Refuel, repair, rearm",
    value: "Yes, by drone",
    concept: true,
    source: "RSI brochure “Refuel. Repair. Rearm.” and the 2018 Vulcan Q&A.",
  },
  {
    label: "Pilot guns",
    value: "4× Size 2",
    concept: true,
    source: "starcitizen.tools specifications, from the unpublished vehicle files. Not a live port.",
  },
  {
    label: "Remote turrets",
    value: "2",
    concept: true,
    source: "RSI brochure and the Star Citizen Wiki both describe two remote turrets.",
  },
  {
    label: "Turret weapons",
    value: "TBA",
    concept: true,
    source: "starcitizen.tools lists those hardpoints as SX, which means the size was not in the files. No brochure number was found.",
  },
]

export const VULCAN_GEAR: RepairGear[] = [
  {
    name: "BARD drone",
    quantity: "4 carried, 2 active",
    role: "Repair, refuel, or rearm. A drone keeps one of those jobs until it returns to the ship.",
    stats: "TBA",
    source: "RSI brochure and the 2018 Q&A. Saga Datasystems is the maker named on the Wiki. Range, repair amount, and module size are not numbered.",
  },
  {
    name: "External fuel tanks",
    quantity: "Hydrogen and quantum, separate from the ship’s own tanks",
    role: "Fuel transferred to another ship by drone.",
    stats: "TBA",
    source: "2018 Q&A. A ballpark of 8–10 small tanks, 2–3 medium tanks, or half a large tank is described as a development estimate, not a final capacity.",
  },
  {
    name: "Parts and ammunition cargo",
    quantity: "12 SCU",
    role: "Stores components and ammunition for rearm and repair.",
    stats: "TBA",
    source: "Ship Matrix cargo is 12 SCU. The Q&A describes the same grid as 2×2×3 SCU. It does not say how much of a hull that repairs.",
  },
]

export const SRV_REPAIR_NOTE =
  "No repair, refuel, or rearm catalog is published for the SRV. Its sourced working gear is the tow beam. Repair amount: TBA."

export const RAFT_REPAIR_NOTE =
  "No repair, refuel, or rearm catalog is published for the RAFT. It is a freight hull. Repair amount: TBA."
