import { describe, expect, it } from 'bun:test';

import { call } from '../src';

const PHONE = '+55 (11) 99999-9999';
const NORMALIZED_PHONE = '5511999999999';
const BASE_URL = `https://wa.me/call/${NORMALIZED_PHONE}`;

describe('call', () => {
  describe('when only a phone number is provided', () => {
    it('returns a wa.me/call URL without a query string', () => {
      expect(call({ phone: PHONE })).toBe(BASE_URL);
    });

    it('normalizes a numeric phone number', () => {
      expect(call({ phone: 5511999999999 })).toBe(BASE_URL);
    });
  });

  describe('when a business payload is provided', () => {
    it('appends the encoded biz_payload parameter', () => {
      expect(call({ phone: PHONE, bizPayload: 'homepage' })).toBe(
        `${BASE_URL}?biz_payload=homepage`,
      );
    });

    it('trims and encodes the payload', () => {
      expect(call({ phone: PHONE, bizPayload: ' landing page ' })).toBe(
        `${BASE_URL}?biz_payload=landing%20page`,
      );
    });
  });

  describe('when the business payload is blank', () => {
    it('omits an empty payload', () => {
      expect(call({ phone: PHONE, bizPayload: '' })).toBe(BASE_URL);
    });

    it('omits a whitespace-only payload', () => {
      expect(call({ phone: PHONE, bizPayload: '   ' })).toBe(BASE_URL);
    });

    it('omits a nullish payload', () => {
      expect(call({ phone: PHONE, bizPayload: null as never })).toBe(BASE_URL);
    });
  });

  describe('when the options are invalid', () => {
    it('throws a TypeError when options are missing', () => {
      expect(() => call(undefined as never)).toThrow(TypeError);
    });

    it('throws a TypeError when the payload has the wrong type', () => {
      expect(() => call({ phone: PHONE, bizPayload: 123 as never })).toThrow(TypeError);
    });

    it('throws a RangeError when the phone is invalid', () => {
      expect(() => call({ phone: '011999999999' })).toThrow(RangeError);
    });
  });

  it('ignores a text property', () => {
    expect(call({ phone: PHONE, text: 'ignored' } as never)).toBe(BASE_URL);
  });
});
