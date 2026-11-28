import assert from "node:assert/strict"
import test from "node:test"
import { bioHasCode, handleIsValid, listsOrg, makeVerifyCode, normalizeHandle, readCitizenProfile } from "./rsi"

test("handles are RSI-shaped", () => {
  assert.equal(handleIsValid(normalizeHandle(" @Tanja_Suun ")), true)
  assert.equal(handleIsValid("no spaces"), false)
  assert.equal(handleIsValid("a"), false)
  assert.equal(handleIsValid("../admin"), false)
})

test("the verify code must appear as its own token", () => {
  const code = "SUUN-AB23CD"
  assert.equal(bioHasCode(`Pilot bio ${code} end`, code), true)
  assert.equal(bioHasCode(`<p>${code}</p>`, code), true)
  assert.equal(bioHasCode("SUUN-AB23CDX", code), false)
  assert.equal(bioHasCode("no code here", code), false)
})

test("org membership is case-insensitive", () => {
  assert.equal(listsOrg(["other", "sbind"], "SBIND"), true)
  assert.equal(listsOrg(["MOLE"], "SBIND"), false)
})

test("citizen payload reads the bio and org sid", () => {
  const profile = readCitizenProfile({
    data: {
      profile: { page: { bio: "<p>SUUN-AB23CD</p>" } },
      organization: { sid: "SBIND" },
      affiliation: [{ sid: "OTHER" }],
    },
  })
  assert.equal(profile.bio.includes("SUUN-AB23CD"), true)
  assert.deepEqual(profile.orgSids, ["SBIND", "OTHER"])
})

test("generated codes use the SUUN- prefix", () => {
  const code = makeVerifyCode()
  assert.match(code, /^SUUN-[A-Z2-9]{6}$/)
})
