import type { MetadataRoute } from "next"
import { BLOCKED_UA_TOKENS } from "@/lib/security/bot"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: [...BLOCKED_UA_TOKENS], disallow: "/" },
      { userAgent: "*", allow: "/" },
    ],
  }
}
