import { describe, expect, it } from 'bun:test';

import { textMessage } from '../src';

const PHONE = '+55 (11) 99999-9999';
const NORMALIZED_PHONE = '5511999999999';
const BASE_URL = `https://wa.me/${NORMALIZED_PHONE}`;

describe('textMessage', () => {
  describe('when only a phone number is provided', () => {
    it('returns a wa.me URL without a query string', () => {
      expect(textMessage({ phone: PHONE })).toBe(BASE_URL);
    });

    it('normalizes a numeric phone number', () => {
      expect(textMessage({ phone: 5511999999999 })).toBe(BASE_URL);
    });
  });

  describe('when a message is provided', () => {
    it('encodes spaces as %20', () => {
      expect(textMessage({ phone: PHONE, text: 'Hello world' })).toBe(
        `${BASE_URL}?text=Hello%20world`,
      );
    });

    it('encodes reserved characters', () => {
      expect(textMessage({ phone: PHONE, text: 'a&b=c?d/e#f' })).toBe(
        `${BASE_URL}?text=a%26b%3Dc%3Fd%2Fe%23f`,
      );
    });

    it('encodes accented characters and emoji', () => {
      expect(textMessage({ phone: PHONE, text: 'Olá 👋' })).toBe(
        `${BASE_URL}?text=Ol%C3%A1%20%F0%9F%91%8B`,
      );
    });

    it('preserves leading and trailing spaces', () => {
      expect(textMessage({ phone: PHONE, text: ' hi ' })).toBe(`${BASE_URL}?text=%20hi%20`);
    });

    it('normalizes LF into %0A', () => {
      expect(textMessage({ phone: PHONE, text: 'line 1\nline 2' })).toBe(
        `${BASE_URL}?text=line%201%0Aline%202`,
      );
    });

    it('normalizes CRLF into %0A', () => {
      expect(textMessage({ phone: PHONE, text: 'line 1\r\nline 2' })).toBe(
        `${BASE_URL}?text=line%201%0Aline%202`,
      );
    });

    it('normalizes a lone CR into %0A', () => {
      expect(textMessage({ phone: PHONE, text: 'line 1\rline 2' })).toBe(
        `${BASE_URL}?text=line%201%0Aline%202`,
      );
    });
  });

  describe('when the message is blank', () => {
    it('omits an empty text', () => {
      expect(textMessage({ phone: PHONE, text: '' })).toBe(BASE_URL);
    });

    it('omits a whitespace-only text', () => {
      expect(textMessage({ phone: PHONE, text: '   ' })).toBe(BASE_URL);
    });

    it('omits a nullish text', () => {
      expect(textMessage({ phone: PHONE, text: null as never })).toBe(BASE_URL);
    });
  });

  describe('when the phone number is invalid', () => {
    it('throws a RangeError', () => {
      expect(() => textMessage({ phone: '011999999999' })).toThrow(RangeError);
    });
  });

  describe('when the options are invalid', () => {
    it('throws a TypeError when options are missing', () => {
      expect(() => textMessage(undefined as never)).toThrow(TypeError);
    });

    it('throws a TypeError when the phone has the wrong type', () => {
      expect(() => textMessage({ phone: null as never })).toThrow(TypeError);
    });

    it('throws a TypeError when the text has the wrong type', () => {
      expect(() => textMessage({ phone: PHONE, text: 123 as never })).toThrow(TypeError);
    });
  });

  describe('when the text contains invalid Unicode', () => {
    it('throws a RangeError', () => {
      expect(() => textMessage({ phone: PHONE, text: '\uD800' })).toThrow(RangeError);
    });
  });

  it('does not mutate the input options', () => {
    const options = { phone: PHONE, text: 'Hello' };

    textMessage(options);

    expect(options).toEqual({ phone: PHONE, text: 'Hello' });
  });
});
