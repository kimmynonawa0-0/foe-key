/**
 * Invite codes skip lookalike characters (I, L, O, 0, 1) so two people can
 * read them out loud over a bad call without confusion.
 */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

export function generateInviteCode(): string {
  const values = new Uint32Array(CODE_LENGTH)
  crypto.getRandomValues(values)
  let code = ''
  for (const value of values) {
    code += ALPHABET[value % ALPHABET.length]
  }
  return code
}

/** Trims, uppercases, and strips anything that cannot be part of a code. */
export function normalizeInviteCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
}
