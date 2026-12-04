import { describe, expect, it } from 'bun:test';

import * as waUrl from '../src';

const PUBLIC_FUNCTIONS = [
  'call',
  'deepLink',
  'isValidPhone',
  'normalizePhone',
  'share',
  'textMessage',
  'tracked',
  'web',
];

describe('public exports', () => {
  it('exposes every public function', () => {
    PUBLIC_FUNCTIONS.forEach((name) => {
      expect(typeof (waUrl as Record<string, unknown>)[name]).toBe('function');
    });
  });

  it('does not expose a default export', () => {
    expect('default' in waUrl).toBe(false);
  });

  it('exports exactly the public API', () => {
    expect(Object.keys(waUrl).sort()).toEqual(PUBLIC_FUNCTIONS);
  });
});
