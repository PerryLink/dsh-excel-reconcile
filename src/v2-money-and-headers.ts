export interface FixedMoney {
  minorUnits: bigint;
  scale: number;
  serialized: string;
}

/**
 * Parses locale-formatted accounting numbers including thousands separators
 * and parentheses negatives `(1,234.50)` into exact BigInt minor units (zero float drift).
 */
export function parseFixedMoney(raw: string | number, scale = 2): FixedMoney {
  let str = String(raw ?? '').trim();
  let negative = false;
  if (str.startsWith('(') && str.endsWith(')')) {
    negative = true;
    str = str.slice(1, -1).trim();
  }
  str = str.replace(/[¥$€£,\s]/g, '');
  if (str.startsWith('-')) {
    negative = !negative;
    str = str.slice(1);
  } else if (str.startsWith('+')) {
    str = str.slice(1);
  }
  if (!/^\d+(?:\.\d+)?$/.test(str)) {
    throw new Error(`Invalid monetary value: ${String(raw)}`);
  }

  const [intPart, fracRaw = ''] = str.split('.');
  const paddedFrac = (fracRaw + '0'.repeat(scale + 1)).slice(0, scale + 1);
  const keptFrac = paddedFrac.slice(0, scale);
  const roundDigit = Number(paddedFrac[scale] ?? '0');

  let minor = BigInt(intPart + keptFrac);
  if (roundDigit >= 5) {
    minor += 1n;
  }
  if (negative && minor !== 0n) {
    minor = -minor;
  }

  return {
    minorUnits: minor,
    scale,
    serialized: formatFixedMoney(minor, scale),
  };
}

/**
 * Formats BigInt minor units into a canonical JSON-safe decimal string.
 */
export function formatFixedMoney(minorUnits: bigint, scale = 2): string {
  const neg = minorUnits < 0n;
  const abs = neg ? -minorUnits : minorUnits;
  const s = abs.toString().padStart(scale + 1, '0');
  const intPart = scale > 0 ? s.slice(0, -scale) : s;
  const fracPart = scale > 0 ? `.${s.slice(-scale)}` : '';
  return `${neg ? '-' : ''}${intPart}${fracPart}`;
}

/**
 * Flattens multi-row merged Excel headers by forward-filling blank parent cells
 * and joining non-empty levels with ` / `.
 */
export function flattenMergedHeaders(headerRows: ReadonlyArray<ReadonlyArray<string>>): string[] {
  if (headerRows.length === 0) return [];
  const colCount = Math.max(...headerRows.map((r) => r.length));
  const filledRows: string[][] = headerRows.map((row) => {
    const out: string[] = [];
    let last = '';
    for (let c = 0; c < colCount; c += 1) {
      const val = String(row[c] ?? '').trim();
      if (val) last = val;
      out.push(last);
    }
    return out;
  });

  const headers: string[] = [];
  for (let c = 0; c < colCount; c += 1) {
    const parts: string[] = [];
    for (const row of filledRows) {
      const cell = row[c];
      if (cell && parts[parts.length - 1] !== cell) {
        parts.push(cell);
      }
    }
    headers.push(parts.join(' / ') || `col_${c + 1}`);
  }
  return headers;
}
