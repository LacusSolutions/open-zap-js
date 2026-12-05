import { normalizePhone } from './phone';
import {
  buildQuery,
  normalizeOptionalString,
  normalizeText,
  normalizeUtm,
  type QueryEntry,
} from './query';
import {
  type CallOptions,
  type DeepLinkOptions,
  type ShareOptions,
  type TextMessageOptions,
  type TrackedOptions,
  type WebOptions,
} from './types';

const WA_ME_BASE = 'https://wa.me/';
const API_WHATSAPP_SEND_BASE = 'https://api.whatsapp.com/send';
const DEEP_LINK_BASE = 'whatsapp://send';
const WEB_WHATSAPP_SEND_BASE = 'https://web.whatsapp.com/send';

function assertOptions(options: unknown): void {
  if (options === null || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('open-zap: options must be an object');
  }
}

/**
 * Builds a standard `wa.me` click-to-chat URL.
 *
 * @example
 *   textMessage({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
 *   // 'https://wa.me/5511999999999?text=Hello%20world'
 *
 * @param options Recipient phone number and optional prefilled message.
 * @returns A URL such as `https://wa.me/5511999999999?text=Hello%20world`.
 * @throws {TypeError} When options, phone, or text have the wrong type.
 * @throws {RangeError} When the phone number or text encoding is invalid.
 */
export function textMessage(options: TextMessageOptions): string {
  assertOptions(options);

  const phone = normalizePhone(options.phone);
  const text = normalizeText(options.text);

  return `${WA_ME_BASE}${phone}${buildQuery([['text', text]])}`;
}

/**
 * Builds an `api.whatsapp.com/send` URL with UTM parameters.
 *
 * @example
 *   tracked({
 *     phone: '+55 (11) 99999-9999',
 *     utm: { source: 'newsletter', campaign: 'spring-sale' },
 *   });
 *   // 'https://api.whatsapp.com/send?phone=5511999999999&utm_source=newsletter&utm_campaign=spring-sale'
 *
 * @param options Recipient phone number, optional prefilled message, and UTM
 *   parameters.
 * @returns A URL such as
 *   `https://api.whatsapp.com/send?phone=5511999999999&utm_source=newsletter`.
 * @throws {TypeError} When options, phone, text, or a UTM value has the wrong
 *   type.
 * @throws {RangeError} When the phone number or text encoding is invalid.
 */
export function tracked(options: TrackedOptions): string {
  assertOptions(options);

  const phone = normalizePhone(options.phone);
  const text = normalizeText(options.text);
  const entries: QueryEntry[] = [
    ['phone', phone],
    ['text', text],
  ];

  normalizeUtm(options.utm).forEach((entry) => entries.push(entry));

  return `${API_WHATSAPP_SEND_BASE}${buildQuery(entries)}`;
}

/**
 * Builds a `wa.me/call` click-to-call URL.
 *
 * This link is voice-only, requires a voice-enabled WhatsApp Business number,
 * and is not supported on WhatsApp Desktop.
 *
 * @example
 *   call({ phone: '+55 (11) 99999-9999', bizPayload: 'homepage' });
 *   // 'https://wa.me/call/5511999999999?biz_payload=homepage'
 *
 * @param options Recipient phone number and optional business payload.
 * @returns A URL such as `https://wa.me/call/5511999999999`.
 * @throws {TypeError} When options, phone, or bizPayload have the wrong type.
 * @throws {RangeError} When the phone number is invalid.
 */
export function call(options: CallOptions): string {
  assertOptions(options);

  const phone = normalizePhone(options.phone);
  const bizPayload = normalizeOptionalString(options.bizPayload, 'bizPayload');

  return `${WA_ME_BASE}call/${phone}${buildQuery([['biz_payload', bizPayload]])}`;
}

/**
 * Builds a `wa.me/?text=` share URL where the sender picks the recipient.
 *
 * @example
 *   share({ text: 'Check this out' });
 *   // 'https://wa.me/?text=Check%20this%20out'
 *
 * @param options Message to share.
 * @returns A URL such as `https://wa.me/?text=Check%20this%20out`.
 * @throws {TypeError} When options or text have the wrong type.
 * @throws {RangeError} When text is missing, blank, or cannot be encoded.
 */
export function share(options: ShareOptions): string {
  assertOptions(options);

  const text = normalizeText(options.text);

  if (text === undefined) {
    throw new RangeError('open-zap: share requires a non-empty text');
  }

  return `${WA_ME_BASE}${buildQuery([['text', text]])}`;
}

/**
 * Builds a `whatsapp://send` deep link for the installed mobile app.
 *
 * The `phone` parameter is de facto; prefer {@link textMessage} as a universal
 * fallback when the app may not be installed.
 *
 * @example
 *   deepLink({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
 *   // 'whatsapp://send?phone=5511999999999&text=Hello%20world'
 *
 * @param options Recipient phone number and optional prefilled message.
 * @returns A URL such as `whatsapp://send?phone=5511999999999&text=Hello`.
 * @throws {TypeError} When options, phone, or text have the wrong type.
 * @throws {RangeError} When the phone number or text encoding is invalid.
 */
export function deepLink(options: DeepLinkOptions): string {
  assertOptions(options);

  const phone = normalizePhone(options.phone);
  const text = normalizeText(options.text);

  return `${DEEP_LINK_BASE}${buildQuery([
    ['phone', phone],
    ['text', text],
  ])}`;
}

/**
 * Builds a `web.whatsapp.com/send` link.
 *
 * The user must be logged into WhatsApp Web. Mobile browsers may redirect to
 * the WhatsApp app instead.
 *
 * @example
 *   web({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
 *   // 'https://web.whatsapp.com/send?phone=5511999999999&text=Hello%20world'
 *
 * @param options Recipient phone number and optional prefilled message.
 * @returns A URL such as
 *   `https://web.whatsapp.com/send?phone=5511999999999&text=Hello`.
 * @throws {TypeError} When options, phone, or text have the wrong type.
 * @throws {RangeError} When the phone number or text encoding is invalid.
 */
export function web(options: WebOptions): string {
  assertOptions(options);

  const phone = normalizePhone(options.phone);
  const text = normalizeText(options.text);

  return `${WEB_WHATSAPP_SEND_BASE}${buildQuery([
    ['phone', phone],
    ['text', text],
  ])}`;
}
