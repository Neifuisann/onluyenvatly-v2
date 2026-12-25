/**
 * Vietnamese names: the given name comes last, and a class register is
 * ordered by it ("Bùi Quốc An" before "Lê Bình").
 */
const compare = new Intl.Collator("vi").compare;
const givenName = (name: string) => name.trim().split(/\s+/).at(-1) ?? "";

/** Class-register order: by given name, then the whole name. */
export function byGivenName(a: string, b: string): number {
  return compare(givenName(a), givenName(b)) || compare(a, b);
}

/** The last two words, for places too narrow for a full name. */
export function shortName(name: string): string {
  return name.trim().split(/\s+/).slice(-2).join(" ");
}
