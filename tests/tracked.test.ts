import { describe, expect, it } from 'bun:test';

import { tracked } from '../src';

const PHONE = '+55 (11) 99999-9999';
const NORMALIZED_PHONE = '5511999999999';
const BASE_URL = 'https://api.whatsapp.com/send';

describe('tracked', () => {
  describe('when only a phone number is provided', () => {
    it('returns an api.whatsapp.com URL with the phone parameter', () => {
      expect(tracked({ phone: PHONE })).toBe(`${BASE_URL}?phone=${NORMALIZED_PHONE}`);
    });
  });

  describe('when a message is provided', () => {
    it('appends the encoded text after the phone', () => {
      expect(tracked({ phone: PHONE, text: 'Spring sale' })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}&text=Spring%20sale`,
      );
    });
  });

  describe('when UTM parameters are provided', () => {
    it('appends a single UTM parameter', () => {
      expect(tracked({ phone: PHONE, utm: { source: 'newsletter' } })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}&utm_source=newsletter`,
      );
    });

    it('keeps the fixed source, medium, campaign, term, content order', () => {
      expect(
        tracked({
          phone: PHONE,
          utm: {
            source: 'newsletter',
            medium: 'email',
            campaign: 'spring',
            term: 'shoes',
            content: 'banner',
          },
        }),
      ).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}`
          + '&utm_source=newsletter'
          + '&utm_medium=email'
          + '&utm_campaign=spring'
          + '&utm_term=shoes'
          + '&utm_content=banner',
      );
    });

    it('ignores the object insertion order', () => {
      expect(
        tracked({
          phone: PHONE,
          utm: { content: 'banner', term: 'shoes', campaign: 'spring' },
        }),
      ).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}`
          + '&utm_campaign=spring'
          + '&utm_term=shoes'
          + '&utm_content=banner',
      );
    });

    it('encodes UTM values', () => {
      expect(
        tracked({
          phone: PHONE,
          utm: { source: 'news letter', campaign: 'a&b' },
        }),
      ).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}`
          + '&utm_source=news%20letter'
          + '&utm_campaign=a%26b',
      );
    });

    it('omits blank UTM values', () => {
      expect(
        tracked({
          phone: PHONE,
          utm: { source: '   ', campaign: null as never },
        }),
      ).toBe(`${BASE_URL}?phone=${NORMALIZED_PHONE}`);
    });

    it('treats a null utm object as absent', () => {
      expect(tracked({ phone: PHONE, utm: null as never })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}`,
      );
    });
  });

  describe('when the options are invalid', () => {
    it('throws a TypeError when options are missing', () => {
      expect(() => tracked(undefined as never)).toThrow(TypeError);
    });

    it('throws a TypeError when utm is not an object', () => {
      expect(() => tracked({ phone: PHONE, utm: [] as never })).toThrow(TypeError);
    });

    it('throws a TypeError when a UTM value is not a string', () => {
      expect(() => tracked({ phone: PHONE, utm: { source: 123 as never } })).toThrow(TypeError);
    });

    it('throws a TypeError when the text has the wrong type', () => {
      expect(() => tracked({ phone: PHONE, text: 123 as never })).toThrow(TypeError);
    });

    it('throws a RangeError when the phone is invalid', () => {
      expect(() => tracked({ phone: '011999999999' })).toThrow(RangeError);
    });
  });
});
