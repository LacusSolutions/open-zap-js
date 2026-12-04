import { describe, expect, it } from 'bun:test';

import { web } from '../src';

const PHONE = '+55 (11) 99999-9999';
const NORMALIZED_PHONE = '5511999999999';
const BASE_URL = 'https://web.whatsapp.com/send';

describe('web', () => {
  describe('when a phone number and message are provided', () => {
    it('returns a WhatsApp Web URL', () => {
      expect(web({ phone: PHONE, text: 'Hello world' })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}&text=Hello%20world`,
      );
    });
  });

  describe('when only a phone number is provided', () => {
    it('returns a WhatsApp Web URL with only the phone parameter', () => {
      expect(web({ phone: PHONE })).toBe(`${BASE_URL}?phone=${NORMALIZED_PHONE}`);
    });

    it('normalizes a numeric phone number', () => {
      expect(web({ phone: 5511999999999 })).toBe(`${BASE_URL}?phone=${NORMALIZED_PHONE}`);
    });
  });

  describe('when the message is provided with special content', () => {
    it('encodes reserved characters', () => {
      expect(web({ phone: PHONE, text: 'a&b=c?d/e#f' })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}&text=a%26b%3Dc%3Fd%2Fe%23f`,
      );
    });

    it('encodes new lines', () => {
      expect(web({ phone: PHONE, text: 'line 1\r\nline 2' })).toBe(
        `${BASE_URL}?phone=${NORMALIZED_PHONE}&text=line%201%0Aline%202`,
      );
    });
  });

  describe('when the message is blank', () => {
    it('omits the text parameter', () => {
      expect(web({ phone: PHONE, text: '   ' })).toBe(`${BASE_URL}?phone=${NORMALIZED_PHONE}`);
    });
  });

  describe('when the options are invalid', () => {
    it('throws a TypeError when options are missing', () => {
      expect(() => web(undefined as never)).toThrow(TypeError);
    });

    it('throws a RangeError when the phone is invalid', () => {
      expect(() => web({ phone: '011999999999' })).toThrow(RangeError);
    });
  });
});
