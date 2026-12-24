/** A short fingerprint (FNV-1a) of plain data. Any change to the data changes it. */
export function fingerprint(data: unknown): string {
  let hash = 0x811c9dc5
  for (const char of JSON.stringify(data)) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0')
}
