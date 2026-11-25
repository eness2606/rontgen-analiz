/** Turkish percent style: "%87,4". Input is a 0–1 fraction unless `fromPercent` is set. */
export function formatPercent(value: number, { digits = 1, fromPercent = false } = {}): string {
  const pct = fromPercent ? value : value * 100;
  return `%${pct.toFixed(digits).replace('.', ',')}`;
}

/** "1,6 sn" */
export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1).replace('.', ',')} sn`;
}
