/** Community rock-break model. Not official CIG math. */

export type EquippedModule = {
  name: string
  passive: boolean
  enabled: boolean
  powerModifier: number
  resistance: number
  instability: number
  window: number
}

export type EquippedGadget = {
  name: string
  resistance: number
  instability: number
  window: number
}

export type BreakInput = {
  massKg: number
  resistancePercent: number
  instabilityPercent: number | null
  laserMaxPower: number
  laserResistance: number
  laserInstability: number
  laserWindow: number
  modules: EquippedModule[]
  gadget: EquippedGadget | null
}

export type BreakResult = {
  activePower: number
  requiredPower: number
  maxMass: number
  effectiveResistance: number
  canBreak: boolean
  reserveRatio: number
  caution: boolean
  adjustedInstability: number | null
  windowNote: string
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function product(values: number[], map: (value: number) => number) {
  return values.reduce((total, value) => total * map(value), 1)
}

function activeModules(modules: EquippedModule[]) {
  return modules.filter((module) => module.passive || module.enabled)
}

export function activeLaserPower(laserMaxPower: number, modules: EquippedModule[]): number {
  const modifiers = activeModules(modules).map((module) => module.powerModifier)
  return laserMaxPower * product(modifiers, (modifier) => 1 + modifier)
}

export function effectiveResistance(resistancePercent: number, modifierPercents: number[]): number {
  const base = resistancePercent / 100
  const factor = product(modifierPercents, (modifier) => 1 + modifier / 100)
  return clamp(base * factor, 0, 0.95)
}

export function requiredPower(massKg: number, resistance: number): number {
  const open = 1 - resistance
  if (open <= 0) return Number.POSITIVE_INFINITY
  return massKg / open / 5
}

export function maxBreakMass(activePower: number, resistance: number): number {
  return 5 * activePower * (1 - resistance)
}

export function adjustedInstability(basePercent: number | null, modifierPercents: number[]): number | null {
  if (basePercent === null || !Number.isFinite(basePercent)) return null
  return Math.max(0, basePercent * product(modifierPercents, (modifier) => 1 + modifier / 100))
}

export function windowNote(instability: number | null): string {
  if (instability === null) {
    return "Instability was left blank. It does not decide whether the rock breaks. A high value only tightens the green charge window."
  }
  if (instability >= 70) {
    return "Adjusted instability is high. The green window will be tight. Power still decides the break."
  }
  if (instability >= 40) {
    return "Adjusted instability is moderate. Expect a narrower charge window than a calm rock."
  }
  return "Adjusted instability is modest. The charge window should stay relatively forgiving."
}

export function evaluateBreak(input: BreakInput): BreakResult {
  const modules = activeModules(input.modules)
  const resistanceMods = [
    input.laserResistance,
    ...modules.map((module) => module.resistance),
    ...(input.gadget ? [input.gadget.resistance] : []),
  ]
  const instabilityMods = [
    input.laserInstability,
    ...modules.map((module) => module.instability),
    ...(input.gadget ? [input.gadget.instability] : []),
  ]
  const resistance = effectiveResistance(input.resistancePercent, resistanceMods)
  const power = activeLaserPower(input.laserMaxPower, input.modules)
  const needed = requiredPower(input.massKg, resistance)
  const reserve = needed > 0 && Number.isFinite(needed) ? power / needed : 0
  return {
    activePower: power,
    requiredPower: needed,
    maxMass: maxBreakMass(power, resistance),
    effectiveResistance: resistance,
    canBreak: power >= needed,
    reserveRatio: reserve,
    caution: power >= needed && reserve < 1.1,
    adjustedInstability: adjustedInstability(input.instabilityPercent, instabilityMods),
    windowNote: windowNote(adjustedInstability(input.instabilityPercent, instabilityMods)),
  }
}
