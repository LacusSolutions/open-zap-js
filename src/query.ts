import { type UtmParams } from './types';

export type QueryEntry = [string, string | undefined];

const LINE_BREAKS = /\r\n|\r/g;
const UTM_QUERY_KEYS: Array<[keyof UtmParams, string]> = [
  ['source', 'utm_source'],
  ['medium', 'utm_medium'],
  ['campaign', 'utm_campaign'],
  ['term', 'utm_term'],
  ['content', 'utm_content'],
];

export function encodeQueryValue(value: string): string {
  try {
    return encodeURIComponent(value);
  } catch {
    throw new RangeError('open-zap: value contains invalid Unicode');
  }
}

export function normalizeText(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new TypeError('open-zap: text must be a string');
  }

  if (value.trim() === '') {
    return undefined;
  }

  return value.replace(LINE_BREAKS, '\n');
}

export function normalizeOptionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new TypeError(`open-zap: ${field} must be a string`);
  }

  const trimmed = value.trim();

  return trimmed === '' ? undefined : trimmed;
}

export function normalizeUtm(utm: unknown): QueryEntry[] {
  if (utm === undefined || utm === null) {
    return [];
  }

  if (typeof utm !== 'object' || Array.isArray(utm)) {
    throw new TypeError('open-zap: utm must be an object');
  }

  const utmParams = utm as UtmParams;
  const entries: QueryEntry[] = [];

  UTM_QUERY_KEYS.forEach(([key, queryKey]) => {
    const value = normalizeOptionalString(utmParams[key], `utm.${key}`);

    if (value !== undefined) {
      entries.push([queryKey, value]);
    }
  });

  return entries;
}

export function buildQuery(entries: QueryEntry[]): string {
  const parts: string[] = [];

  entries.forEach(([key, value]) => {
    if (value !== undefined) {
      parts.push(`${key}=${encodeQueryValue(value)}`);
    }
  });

  return parts.length === 0 ? '' : `?${parts.join('&')}`;
}
