import { shortName } from "../../../lib/names.ts";

/**
 * Names for narrow lanes. A Vietnamese given name comes last, so cutting the
 * end of "Nguyễn Thị Minh Anh" hides exactly the part the class calls out.
 * Keeps the last two words; classmates who would then look the same keep
 * their family initial, or the full name if even that is shared.
 */
export function laneNames(names: readonly string[]): string[] {
  const words = names.map((n) => n.trim().split(/\s+/));
  const short = names.map(shortName);
  const initialed = words.map((w, i) =>
    w.length > 2 ? `${[...(w[0] ?? "")][0]}. ${short[i]}` : (short[i] ?? ""),
  );
  const unique = (list: string[], i: number) =>
    list.filter((n) => n === list[i]).length === 1;
  return names.map((name, i) => {
    if (unique(short, i)) return short[i] ?? name;
    if (unique(initialed, i)) return initialed[i] ?? name;
    return name.trim();
  });
}
