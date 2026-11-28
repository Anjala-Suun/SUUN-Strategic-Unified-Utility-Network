import assert from "node:assert/strict"
import test from "node:test"
import { bioHasCode, handleIsValid, listsOrg, makeVerifyCode, normalizeHandle, readCitizenPage, readCitizenProfile } from "./rsi"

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

test("nested v2 payload reads bio text and organization.info.sid", () => {
  const profile = readCitizenProfile({
    success: true,
    data: {
      profile: {
        handle: "AVSuun",
        bio: { text: "Pilot SUUN-AB23CD", html: "<p>Pilot <b>SUUN-AB23CD</b></p>" },
      },
      organization: {
        organization: { info: { sid: "SBIND", name: "SUUN" } },
        affiliations: [{ sid: "OTHER", name: "Other" }],
      },
    },
  })
  assert.equal(profile.bio.includes("SUUN-AB23CD"), true)
  assert.equal(profile.bio.includes("<p>"), false)
  assert.deepEqual(profile.orgSids, ["SBIND", "OTHER"])
})

test("RSI citizen HTML yields the bio and org links", () => {
  const profile = readCitizenPage(`
    <div class="entry bio">
      <span class="label">Bio</span>
      <div class="value">Code &amp; <b>SUUN-AB23CD</b><br>end</div>
    </div>
    <a href="/orgs/SBIND">org</a>
    <a href="/orgs/SBIND/members">members</a>
    <a href="/orgs/OTHER">other</a>
  `)
  assert.equal(profile.bio, "Code & SUUN-AB23CD\nend")
  assert.deepEqual(profile.orgSids, ["SBIND", "OTHER"])
})

test("generated codes use the SUUN- prefix", () => {
  const code = makeVerifyCode()
  assert.match(code, /^SUUN-[A-Z2-9]{6}$/)
})
