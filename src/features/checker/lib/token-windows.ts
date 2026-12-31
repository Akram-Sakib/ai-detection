/** The most tokens the model reads at once. */
const MAX_TOKENS = 512;

/**
 * Splits tokens that are too many for one read into even windows. Each keeps
 * the opening and closing tokens the model expects.
 */
export function tokenWindows(ids: number[], max = MAX_TOKENS): number[][] {
  if (ids.length <= max) return [ids];
  const open = ids[0]!;
  const close = ids.at(-1)!;
  const body = ids.slice(1, -1);
  const count = Math.ceil(body.length / (max - 2));
  const border = (i: number) => Math.round((i * body.length) / count);
  return Array.from({ length: count }, (_, i) => [
    open,
    ...body.slice(border(i), border(i + 1)),
    close,
  ]);
}
