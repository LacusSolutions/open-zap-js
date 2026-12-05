import { type PhoneInput } from './types';

const MIN_PHONE_LENGTH = 7;
const MAX_PHONE_LENGTH = 15;
const PHONE_FORMATTING = /[ ()-]/g;
const PHONE_DIGITS = /^\d+$/;

/**
 * Normalizes a phone number to E.164-style digits, without the leading `+`.
 *
 * Accepts strings with formatting (`+55 (11) 99999-9999`), a `00` international
 * prefix, or digits only, as well as positive integers.
 *
 * @example
 *   normalizePhone('+55 (11) 99999-9999');
 *   // '5511999999999'
 *
 * @param phone Formatted string or positive integer.
 * @returns Digits only, with 7 to 15 characters.
 * @throws {TypeError} When the phone is not a string or number.
 * @throws {RangeError} When the phone is empty, negative, non-integer, contains
 *   unsupported characters, starts with zero, or has an invalid length.
 */
export function normalizePhone(phone: PhoneInput): string {
  let value: string;

  if (typeof phone === 'number') {
    if (!isFinite(phone) || phone % 1 !== 0 || phone <= 0) {
      throw new RangeError('open-zap: phone must be a positive integer');
    }

    value = String(phone);
  } else if (typeof phone === 'string') {
    value = phone;
  } else {
    throw new TypeError('open-zap: phone must be a string or number');
  }

  value = value.trim();

  if (!value) {
    throw new RangeError('open-zap: phone must not be empty');
  }

  if (value.charAt(0) === '-') {
    throw new RangeError('open-zap: phone must be a positive integer');
  }

  if (value.charAt(0) === '+') {
    value = value.slice(1);
  } else if (value.slice(0, 2) === '00') {
    value = value.slice(2);
  }

  value = value.replace(PHONE_FORMATTING, '');

  if (!PHONE_DIGITS.test(value)) {
    throw new RangeError(
      'open-zap: phone may contain only digits, spaces, parentheses and hyphens',
    );
  }

  if (value.length < MIN_PHONE_LENGTH || value.length > MAX_PHONE_LENGTH) {
    throw new RangeError('open-zap: phone must contain 7 to 15 digits');
  }

  if (value.charAt(0) === '0') {
    throw new RangeError('open-zap: phone must include a country code and not start with zero');
  }

  return value;
}

/**
 * Validates a phone number without throwing.
 *
 * @example
 *   isValidPhone('+55 (11) 99999-9999'); // true
 *   isValidPhone('011 99999-9999'); // false
 *
 * @param phone Value to validate.
 * @returns `true` when {@link normalizePhone} would succeed, otherwise `false`.
 */
export function isValidPhone(phone: unknown): boolean {
  try {
    normalizePhone(phone as PhoneInput);

    return true;
  } catch {
    return false;
  }
}
