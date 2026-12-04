/**
 * A phone number as a string with optional formatting, or a positive integer.
 *
 * Strings may include a leading `+` or `00` international prefix, spaces,
 * parentheses and hyphens. The country code is required.
 */
export type PhoneInput = number | string;

/**
 * Standard UTM parameters used to tag campaign URLs.
 */
export interface UtmParams {
  /**
   * Campaign name, serialized as `utm_campaign`.
   */
  campaign?: string;
  /**
   * Creative or content variant, serialized as `utm_content`.
   */
  content?: string;
  /**
   * Marketing medium, serialized as `utm_medium`.
   */
  medium?: string;
  /**
   * Traffic source, serialized as `utm_source`.
   */
  source?: string;
  /**
   * Paid-search term, serialized as `utm_term`.
   */
  term?: string;
}

/**
 * Options for building a standard `wa.me` click-to-chat link.
 */
export interface TextMessageOptions {
  /**
   * Recipient phone number, including the country code.
   */
  phone: PhoneInput;
  /**
   * Optional prefilled message. Omitted when empty or blank.
   */
  text?: string;
}

/**
 * Options for building a tracked `api.whatsapp.com/send` link.
 */
export interface TrackedOptions {
  /**
   * Recipient phone number, including the country code.
   */
  phone: PhoneInput;
  /**
   * Optional prefilled message. Omitted when empty or blank.
   */
  text?: string;
  /**
   * Optional UTM parameters appended to the link.
   */
  utm?: UtmParams;
}

/**
 * Options for building a `wa.me/call` click-to-call link.
 */
export interface CallOptions {
  /**
   * Optional business payload sent as `biz_payload`. WhatsApp returns it in the
   * call `connect` and `terminate` webhooks.
   */
  bizPayload?: string;
  /**
   * Recipient phone number, including the country code.
   */
  phone: PhoneInput;
}

/**
 * Options for building a contact-picker share link.
 */
export interface ShareOptions {
  /**
   * Message to share. Required and must not be blank.
   */
  text: string;
}

/**
 * Options for building a `whatsapp://send` app deep link.
 */
export interface DeepLinkOptions {
  /**
   * Recipient phone number, including the country code.
   */
  phone: PhoneInput;
  /**
   * Optional prefilled message. Omitted when empty or blank.
   */
  text?: string;
}

/**
 * Options for building a `web.whatsapp.com/send` link.
 */
export interface WebOptions {
  /**
   * Recipient phone number, including the country code.
   */
  phone: PhoneInput;
  /**
   * Optional prefilled message. Omitted when empty or blank.
   */
  text?: string;
}
