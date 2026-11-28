import assert from "node:assert/strict"
import test from "node:test"
import { bodyKind, groupOrePlaces } from "./ores"
import { ARRASTRA_SPECS, VULCAN_GEAR, VULCAN_SPECS } from "./specs"

test("body kinds collapse belts and keep planets", () => {
  assert.equal(bodyKind("asteroidBelt"), "belt")
  assert.equal(bodyKind("asteroid field"), "belt")
  assert.equal(bodyKind("planet"), "planet")
  assert.equal(bodyKind("lagrangePoint"), "lagrange")
  assert.equal(bodyKind("unknown"), "other")
})

test("occurrences group by system and body and keep rock labels", () => {
  const found = groupOrePlaces({
    method: "ship",
    placeLimit: 3,
    ores: [{ code: "QUAN", name: "Quantanium" }],
    systems: [{ code: "STANTON", name: "Stanton" }],
    bodies: [
      { slug: "yela", systemCode: "STANTON", name: "Yela", type: "moon" },
      { slug: "aaron", systemCode: "STANTON", name: "Aaron Halo", type: "asteroidBelt" },
      { slug: "cellin", systemCode: "STANTON", name: "Cellin", type: "moon" },
    ],
    occurrences: [
      { oreCode: "QUAN", systemCode: "STANTON", bodySlug: "yela", method: "ship", rocks: ["Quantanium cluster"] },
      { oreCode: "QUAN", systemCode: "STANTON", bodySlug: "yela", method: "ship", rocks: ["Mixed rock"] },
      { oreCode: "QUAN", systemCode: "STANTON", bodySlug: "aaron", method: "ship", rocks: ["Belt rock"] },
      { oreCode: "QUAN", systemCode: "STANTON", bodySlug: "cellin", method: "roc", rocks: ["Ignored"] },
      { oreCode: "QUAN", systemCode: "STANTON", bodySlug: "cellin", method: "ship", rocks: [] },
    ],
  })

  assert.equal(found.length, 1)
  assert.equal(found[0]?.name, "Quantanium")
  assert.equal(found[0]?.places.length, 3)
  assert.equal(found[0]?.morePlaces, 0)
  const yela = found[0]?.places.find((place) => place.body === "Yela")
  assert.equal(yela?.kind, "moon")
  assert.equal(yela?.system, "Stanton")
  assert.deepEqual(yela?.rocks, ["Quantanium cluster", "Mixed rock"])
  const belt = found[0]?.places.find((place) => place.body === "Aaron Halo")
  assert.equal(belt?.kind, "belt")
})

test("concept specs cite Size 3 lasers and leave unpublished numbers as TBA", () => {
  const lasers = ARRASTRA_SPECS.find((row) => row.label === "Mining lasers")
  const slots = ARRASTRA_SPECS.find((row) => row.label === "Module slots")
  const turrets = VULCAN_SPECS.find((row) => row.label === "Turret weapons")
  assert.equal(lasers?.value, "3× remote, Size 3")
  assert.equal(lasers?.concept, true)
  assert.equal(slots?.value, "TBA")
  assert.equal(turrets?.value, "TBA")
  assert.equal(VULCAN_GEAR.some((row) => row.name === "BARD drone" && row.stats === "TBA"), true)
})
