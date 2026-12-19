import { describe, expect, it } from 'vitest';
import {
  parseFixedMoney,
  formatFixedMoney,
  flattenMergedHeaders,
} from '../src/v2-money-and-headers.js';

describe('dsh-excel-reconcile v2 fixed-point money and merged headers', () => {
  it('parses accounting parentheses negatives and thousands separators with zero float drift', () => {
    const neg = parseFixedMoney('(¥1,234.50)', 2);
    expect(neg.minorUnits).toBe(-123450n);
    expect(neg.serialized).toBe('-1234.50');

    const a = parseFixedMoney('0.10', 2);
    const b = parseFixedMoney('0.20', 2);
    expect(formatFixedMoney(a.minorUnits + b.minorUnits, 2)).toBe('0.30');
  });

  it('flattens multi-row merged Excel headers left-to-right', () => {
    const headers = flattenMergedHeaders([
      ['2026 Q4', '', '2026 Q3', ''],
      ['收入', '成本', '收入', '成本'],
    ]);
    expect(headers).toEqual(['2026 Q4 / 收入', '2026 Q4 / 成本', '2026 Q3 / 收入', '2026 Q3 / 成本']);
  });
});
