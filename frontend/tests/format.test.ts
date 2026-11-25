import { expect, test } from 'vitest';
import { formatPercent, formatSeconds } from '@/lib/format';

test('formatPercent uses Turkish style: leading % and decimal comma', () => {
  expect(formatPercent(0.874)).toBe('%87,4');
  expect(formatPercent(0.02)).toBe('%2,0');
  expect(formatPercent(1)).toBe('%100,0');
  expect(formatPercent(60, { fromPercent: true, digits: 0 })).toBe('%60');
});

test('formatSeconds turns ms into seconds with a decimal comma', () => {
  expect(formatSeconds(1640)).toBe('1,6 sn');
  expect(formatSeconds(0)).toBe('0,0 sn');
});
