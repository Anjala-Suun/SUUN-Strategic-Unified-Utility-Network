import "server-only"

import { sanitizeUpstreamMessage } from "@/lib/security/errors"

export class MissingApiKeyError extends Error {
  readonly envName: string

  constructor(envName: string) {
    super(`Missing ${envName}`)
    this.name = "MissingApiKeyError"
    this.envName = envName
  }
}

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new MissingApiKeyError(name)
  return value
}

export async function readJson(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new Error(`Response was not JSON (HTTP ${response.status})`)
  }
}

export function errorText(error: unknown): string {
  if (error instanceof MissingApiKeyError) return `${error.envName} is not set`
  if (error instanceof Error && error.message) return sanitizeUpstreamMessage(error.message)
  return "Request failed"
}

type CachedRequest = {
  url: string
  headers?: HeadersInit
  revalidate: number
}

export async function cachedJson({ url, headers, revalidate }: CachedRequest): Promise<unknown> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...headers,
    },
    next: { revalidate },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }
  return readJson(response)
}
