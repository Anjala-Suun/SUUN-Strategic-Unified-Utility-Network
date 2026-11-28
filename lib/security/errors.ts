const SECRETISH =
  /bearer\s+\S+|sb_secret_|service_role|sk_live|sk_test|eyJ[A-Za-z0-9_-]{20,}|api[_-]?key\s*[:=]\s*\S+|token\s*[:=]\s*\S+/i

/**
 * Turn an upstream failure into a short message that cannot carry a key,
 * token, or response body. HTTP status numbers we generated ourselves are kept.
 */
export function sanitizeUpstreamMessage(message: string): string {
  const trimmed = message.trim()
  if (!trimmed || SECRETISH.test(trimmed)) return "Request failed"
  if (/^HTTP \d{3}$/.test(trimmed)) return trimmed
  if (trimmed.startsWith("Response was not JSON")) {
    return "The upstream service returned an unexpected response."
  }
  return "Request failed"
}
