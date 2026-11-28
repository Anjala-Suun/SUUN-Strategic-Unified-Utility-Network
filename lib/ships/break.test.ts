import assert from "node:assert/strict"
import test from "node:test"
import { activeLaserPower, effectiveResistance, evaluateBreak, requiredPower } from "./break"

test("UVerse worked check: 8500 kg at 40% with a 30% resistance cut", () => {
  const resistance = effectiveResistance(40, [-30])
  assert.ok(Math.abs(resistance - 0.28) < 0.0001)
  const needed = requiredPower(8500, resistance)
  assert.ok(Math.abs(needed - 2361.11) < 0.1)
  const result = evaluateBreak({
    massKg: 8500,
    resistancePercent: 40,
    instabilityPercent: null,
    laserMaxPower: 3900,
    laserResistance: -30,
    laserInstability: 0,
    laserWindow: 0,
    modules: [],
    gadget: null,
  })
  assert.equal(result.canBreak, true)
  assert.ok(result.activePower > result.requiredPower)
})

test("Surge power and Sabir resistance stack with the laser", () => {
  const power = activeLaserPower(3900, [
    {
      name: "Surge",
      passive: false,
      enabled: true,
      powerModifier: 0.5,
      resistance: -15.5,
      instability: 10,
      window: 0,
    },
  ])
  assert.equal(power, 5850)
  const resistance = effectiveResistance(40, [-30, -15.5, -50])
  assert.ok(Math.abs(resistance - 0.4 * 0.7 * 0.845 * 0.5) < 0.0001)
})

test("a disabled active module does not change power", () => {
  const power = activeLaserPower(1000, [
    {
      name: "Surge",
      passive: false,
      enabled: false,
      powerModifier: 0.5,
      resistance: -15.5,
      instability: 0,
      window: 0,
    },
  ])
  assert.equal(power, 1000)
})

test("resistance is capped at 95%", () => {
  assert.equal(effectiveResistance(100, [50]), 0.95)
})
