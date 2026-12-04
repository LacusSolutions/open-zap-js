import { describe, expect, it } from 'bun:test';

import { share } from '../src';

const BASE_URL = 'https://wa.me/';

describe('share', () => {
  describe('when a message is provided', () => {
    it('returns a wa.me URL with only the text parameter', () => {
      expect(share({ text: 'Check this out' })).toBe(`${BASE_URL}?text=Check%20this%20out`);
    });

    it('encodes reserved characters', () => {
      expect(share({ text: 'a&b=c?d/e#f' })).toBe(`${BASE_URL}?text=a%26b%3Dc%3Fd%2Fe%23f`);
    });

    it('encodes emoji', () => {
      expect(share({ text: 'Olá 👋' })).toBe(`${BASE_URL}?text=Ol%C3%A1%20%F0%9F%91%8B`);
    });

    it('encodes new lines', () => {
      expect(share({ text: 'line 1\nline 2' })).toBe(`${BASE_URL}?text=line%201%0Aline%202`);
    });

    it('never includes a phone parameter', () => {
      expect(share({ text: 'Hello' })).not.toContain('phone=');
    });
  });

  describe('when the message is blank', () => {
    it('throws a RangeError for an empty text', () => {
      expect(() => share({ text: '' })).toThrow(RangeError);
    });

    it('throws a RangeError for a whitespace-only text', () => {
      expect(() => share({ text: '   ' })).toThrow(RangeError);
    });

    it('throws a RangeError for a missing text', () => {
      expect(() => share({} as never)).toThrow(RangeError);
    });

    it('throws a RangeError for a nullish text', () => {
      expect(() => share({ text: null as never })).toThrow(RangeError);
    });
  });

  describe('when the options are invalid', () => {
    it('throws a TypeError when options are missing', () => {
      expect(() => share(undefined as never)).toThrow(TypeError);
    });

    it('throws a TypeError when the text has the wrong type', () => {
      expect(() => share({ text: 123 as never })).toThrow(TypeError);
    });
  });
});
