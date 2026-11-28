import assert from "node:assert/strict"
import test from "node:test"
import { readCitizenPage, readCitizenProfile } from "@/lib/auth/rsi"
import { namesMatch, parseMembers, parseOrganization } from "./parse"
import { starCitizenUrl } from "./sc-url"

test("parses a camelCase organization envelope", () => {
  const org = parseOrganization({
    success: true,
    updatedAt: "2026-11-01T00:00:00.000Z",
    data: {
      sid: "SBIND",
      name: "SUUN - Strategic Unified Utility Network",
      logo: "https://cdn.example.test/logo.png",
      memberCount: 15,
      headline: { plaintext: "A dedicated collective." },
    },
  })

  assert.equal(org.name, "Strategic Unified Utility Network")
  assert.equal(org.registeredName, "SUUN - Strategic Unified Utility Network")
  assert.equal(org.memberCount, 15)
  assert.equal(org.headline, "A dedicated collective.")
  assert.equal(org.logoUrl, "https://cdn.example.test/logo.png")
  assert.equal(org.sid, "SBIND")
  assert.equal(namesMatch(org.registeredName, org.name), true)
})

test("parses snake_case fields and a relative logo", () => {
  const org = parseOrganization({
    data: {
      info: {
        name: "Other Listing",
        logo: "/media/logo/SBIND-Logo.png",
        member_count: "15",
        headline: "<p>Hello <strong>there</strong></p>",
      },
    },
  })

  assert.equal(org.registeredName, "Other Listing")
  assert.equal(org.memberCount, 15)
  assert.equal(org.headline, "Hello there")
  assert.equal(org.logoUrl, "https://robertsspaceindustries.com/media/logo/SBIND-Logo.png")
  assert.equal(namesMatch(org.registeredName, org.name), false)
})

test("parses member rows from handle or nickname fields", () => {
  const members = parseMembers({
    data: {
      total: 2,
      members: [
        { handle: "Anjala", display: "Anjala V'el Suun", rank: "Founder", avatar: "/avatar/a.jpg" },
        { nickname: "pilot", displayname: "Pilot", rank: { name: "Member" }, image: "https://cdn.example.test/p.jpg" },
      ],
    },
  })

  assert.equal(members.length, 2)
  assert.deepEqual(members[0], {
    handle: "Anjala",
    display: "Anjala V'el Suun",
    rank: "Founder",
    avatarUrl: "https://robertsspaceindustries.com/avatar/a.jpg",
  })
  assert.equal(members[1]?.handle, "pilot")
  assert.equal(members[1]?.rank, "Member")
  assert.equal(members[1]?.avatarUrl, "https://cdn.example.test/p.jpg")
})

test("nested v2 user payload keeps the main org and affiliations", () => {
  const profile = readCitizenProfile({
    data: {
      profile: { bio: { html: "<p>Hello &amp; welcome</p>" } },
      organization: {
        organization: { info: { sid: "SBIND" } },
        affiliations: [{ sid: "SBIND" }, { sid: "WELCOME" }],
      },
    },
  })
  assert.equal(profile.bio, "Hello & welcome")
  assert.deepEqual(profile.orgSids, ["SBIND", "WELCOME"])
})

test("RSI HTML parse decodes the bio and reads org SIDs", () => {
  const profile = readCitizenPage(
    '<div class="entry bio"><span class="label">Bio</span><div class="value">&#83;UUN-AB23CD</div></div><a href="/orgs/SBIND">x</a>',
  )
  assert.equal(profile.bio, "SUUN-AB23CD")
  assert.deepEqual(profile.orgSids, ["SBIND"])
})

test("refuses refresh=true and stays on v2", () => {
  assert.equal(
    starCitizenUrl("/v2/organizations/SBIND"),
    "https://api.starcitizen-api.com/v2/organizations/SBIND",
  )
  assert.equal(
    starCitizenUrl("/v2/organizations/SBIND/members?page=2&refresh=false"),
    "https://api.starcitizen-api.com/v2/organizations/SBIND/members?page=2",
  )
  assert.throws(() => starCitizenUrl("/v2/me?refresh=true"), /refresh=true/)
  assert.throws(() => starCitizenUrl("/v1/me"), /v2/)
  assert.throws(() => starCitizenUrl("https://example.test/v2/me"), /api.starcitizen-api.com/)
})
