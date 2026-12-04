import { describe, expect, it } from 'bun:test';

import { isValidPhone, normalizePhone } from '../src';

function label(value: unknown): string {
  return typeof value === 'string' ? JSON.stringify(value) : String(value);
}

describe('normalizePhone', () => {
  describe('when the phone number is valid', () => {
    it('returns digits for a formatted international number', () => {
      expect(normalizePhone('+55 (11) 99999-9999')).toBe('5511999999999');
    });

    it('returns digits for a spaced number', () => {
      expect(normalizePhone('5511 99999 9999')).toBe('5511999999999');
    });

    it('removes the 00 international prefix', () => {
      expect(normalizePhone('0044 20 7946 0958')).toBe('442079460958');
    });

    it('accepts a digits-only string', () => {
      expect(normalizePhone('5511999999999')).toBe('5511999999999');
    });

    it('accepts a positive integer', () => {
      expect(normalizePhone(5511999999999)).toBe('5511999999999');
    });

    it('accepts the minimum length of 7 digits', () => {
      expect(normalizePhone('1234567')).toBe('1234567');
    });

    it('accepts the maximum length of 15 digits', () => {
      expect(normalizePhone('123456789012345')).toBe('123456789012345');
    });
  });

  describe('when the phone number is structurally invalid', () => {
    const invalidPhones: unknown[] = [
      '',
      '   ',
      '-5511999999999',
      '55.11.99999-9999',
      '5511abc9999',
      '55+11999999999',
      '011999999999',
      '123456',
      '1234567890123456',
      '+',
      '++5511999999999',
      '5511999999999x123',
      -5511999999999,
      -1,
      NaN,
      Infinity,
      -Infinity,
      1.5,
      0,
    ];

    invalidPhones.forEach((phone) => {
      it(`throws a RangeError for ${label(phone)}`, () => {
        expect(() => normalizePhone(phone as never)).toThrow(RangeError);
      });
    });
  });

  describe('when the phone number has the wrong type', () => {
    const invalidValues: unknown[] = [null, undefined, true, {}, []];

    invalidValues.forEach((phone) => {
      it(`throws a TypeError for ${label(phone)}`, () => {
        expect(() => normalizePhone(phone as never)).toThrow(TypeError);
      });
    });
  });
});

describe('isValidPhone', () => {
  describe('when the phone number is valid', () => {
    it('returns true for a formatted string', () => {
      expect(isValidPhone('+55 (11) 99999-9999')).toBe(true);
    });

    it('returns true for a digits-only string', () => {
      expect(isValidPhone('5511999999999')).toBe(true);
    });

    it('returns true for a positive integer', () => {
      expect(isValidPhone(5511999999999)).toBe(true);
    });
  });

  describe('when the phone number is invalid', () => {
    const invalidValues: unknown[] = [
      null,
      undefined,
      '',
      '   ',
      'abc',
      '123456',
      '1234567890123456',
      '011999999999',
      -1,
      {},
      [],
    ];

    invalidValues.forEach((phone) => {
      it(`returns false for ${label(phone)}`, () => {
        expect(isValidPhone(phone)).toBe(false);
      });
    });
  });
});
