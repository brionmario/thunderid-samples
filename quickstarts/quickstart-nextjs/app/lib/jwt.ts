export type JwtPart = Record<string, unknown>

function decodeJwtPart(part: string): JwtPart | null {
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtPart
  } catch {
    return null
  }
}

/** Splits a JWT and decodes its header and payload. Returns null for an opaque token. */
export function parseJwt(token: string): { parts: string[]; header: JwtPart | null; payload: JwtPart | null } | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  return { parts, header: decodeJwtPart(parts[0]), payload: decodeJwtPart(parts[1]) }
}
