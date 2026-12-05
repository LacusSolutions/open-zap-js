<p align="center">
  <img src="https://github.com/user-attachments/assets/5d3cc986-a158-4737-a58f-c11072c6e005" alt="open-zap banner" />
</p>

![NPM Latest Version](https://img.shields.io/npm/v/open-zap)
![Bundle Size](https://img.shields.io/bundlephobia/min/open-zap?label=bundle%20size)
![Downloads Count](https://img.shields.io/npm/dm/open-zap.svg)
![Test Status](https://img.shields.io/github/actions/workflow/status/LacusSolutions/open-zap-js/release.yml?label=ci/cd)
![Last Update Date](https://img.shields.io/github/last-commit/LacusSolutions/open-zap-js)
![Project License](https://img.shields.io/github/license/LacusSolutions/open-zap-js)

Zero-dependency JavaScript/TypeScript utility to build WhatsApp URLs and deep links — click-to-chat links (`wa.me`), tracked business links, click-to-call links, contact-picker shares, app deep links, and WhatsApp Web links.

## Browser Support

| ![Chrome](https://raw.github.com/alrra/browser-logos/master/src/chrome/chrome_48x48.png) | ![Firefox](https://raw.github.com/alrra/browser-logos/master/src/firefox/firefox_48x48.png) | ![Safari](https://raw.github.com/alrra/browser-logos/master/src/safari/safari_48x48.png) | ![Opera](https://raw.github.com/alrra/browser-logos/master/src/opera/opera_48x48.png) | ![Edge](https://raw.github.com/alrra/browser-logos/master/src/edge/edge_48x48.png) |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Latest ✔                                                                                 | Latest ✔                                                                                    | Latest ✔                                                                                 | Latest ✔                                                                              | Latest ✔                                                                           |

## Installation

```bash
# using NPM
$ npm install --save open-zap

# using Bun
$ bun add open-zap
```

## Import

The package exposes named exports only, so bundlers can tree-shake the builders you do not use.

```js
// ES Modules
import { call, textMessage } from 'open-zap';

// Common JS
const { call, textMessage } = require('open-zap');
```

or import it through your HTML file, using CDN:

```html
<script src="https://cdn.jsdelivr.net/npm/open-zap@latest/dist/open-zap.min.js"></script>
```

The UMD build exposes a global `openZap` object:

```js
openZap.textMessage({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
```

## Usage

All builders are pure functions that accept a single options object and return a URL string:

| Builder       | Output                                             | Use case                                          |
| ------------- | -------------------------------------------------- | ------------------------------------------------- |
| `textMessage` | `https://wa.me/<phone>?text=...`                   | Standard click-to-chat link                       |
| `tracked`     | `https://api.whatsapp.com/send?phone=...`          | Click-to-chat with UTM campaign parameters        |
| `call`        | `https://wa.me/call/<phone>`                       | Click-to-call link for a WhatsApp Business number |
| `share`       | `https://wa.me/?text=...`                          | Share a message; the sender picks the recipient   |
| `deepLink`    | `whatsapp://send?phone=...&text=...`               | Open the installed WhatsApp app                   |
| `web`         | `https://web.whatsapp.com/send?phone=...&text=...` | Open a chat in WhatsApp Web                       |

### Standard message

```js
import { textMessage } from 'open-zap';

textMessage({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
// 'https://wa.me/5511999999999?text=Hello%20world'

textMessage({ phone: 5511999999999 });
// 'https://wa.me/5511999999999'
```

### Tracked link (UTM)

```js
import { tracked } from 'open-zap';

tracked({
  phone: '+55 (11) 99999-9999',
  text: 'Spring sale',
  utm: {
    source: 'newsletter',
    medium: 'email',
    campaign: 'spring-sale',
    term: 'shoes',
    content: 'banner',
  },
});
// 'https://api.whatsapp.com/send?phone=5511999999999&text=Spring%20sale'
//   + '&utm_source=newsletter&utm_medium=email&utm_campaign=spring-sale'
//   + '&utm_term=shoes&utm_content=banner'
```

UTM parameters are always serialized in the fixed order `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, regardless of the object's insertion order. Blank values are omitted.

### Click-to-call

```js
import { call } from 'open-zap';

call({ phone: '+55 (11) 99999-9999' });
// 'https://wa.me/call/5511999999999'

call({ phone: '+55 (11) 99999-9999', bizPayload: 'homepage' });
// 'https://wa.me/call/5511999999999?biz_payload=homepage'
```

> Click-to-call links only start voice calls, only work with a voice-enabled WhatsApp Business account, and are not supported on WhatsApp Desktop.

### Share (contact picker)

```js
import { share } from 'open-zap';

share({ text: 'Check this out' });
// 'https://wa.me/?text=Check%20this%20out'
```

`share` requires a non-empty `text`, because WhatsApp ignores a link with no message.

### Deep link

```js
import { deepLink } from 'open-zap';

deepLink({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
// 'whatsapp://send?phone=5511999999999&text=Hello%20world'
```

> Deep links open the installed mobile app. When the app may not be installed, prefer `textMessage`, whose `https://wa.me` URL falls back to WhatsApp Web.

### WhatsApp Web

```js
import { web } from 'open-zap';

web({ phone: '+55 (11) 99999-9999', text: 'Hello world' });
// 'https://web.whatsapp.com/send?phone=5511999999999&text=Hello%20world'
```

> WhatsApp Web requires an active login. On mobile browsers, `web.whatsapp.com` often redirects to the WhatsApp app.

## Phone numbers

Every builder normalizes `phone` before it appears in the URL. Strings may include a leading `+` or `00` international prefix, spaces, parentheses and hyphens; positive integers are also accepted. The country code is required.

```js
import { isValidPhone, normalizePhone } from 'open-zap';

normalizePhone('+55 (11) 99999-9999'); // '5511999999999'
normalizePhone('0055 11 99999-9999'); // '5511999999999'
normalizePhone(5511999999999); // '5511999999999'

isValidPhone('+55 (11) 99999-9999'); // true
isValidPhone('011 99999-9999'); // false
```

A phone number is rejected when it:

- is not a string or number (`TypeError`);
- is empty, negative, or not an integer (`RangeError`);
- contains characters other than digits, spaces, parentheses and hyphens (`RangeError`);
- has fewer than 7 or more than 15 digits (`RangeError`);
- starts with zero, which means the country code is missing (`RangeError`).

`isValidPhone` is a non-throwing predicate that returns `false` in all of those cases.

## Text handling

- `text` is encoded with `encodeURIComponent`, so spaces become `%20` and reserved characters are escaped.
- `\r\n` and `\r` line breaks are normalized to `\n` (`%0A`).
- Empty or whitespace-only text is omitted from the URL, except in `share`, which requires it.
- Passing a non-string `text` throws a `TypeError`.

## Error handling

Invalid input throws errors whose messages start with `open-zap:`:

```js
try {
  textMessage({ phone: '011 99999-9999' });
} catch (error) {
  // RangeError: open-zap: phone must include a country code and not start with zero
}
```

Use `TypeError`/`RangeError` checks, not message parsing, if you need to branch on the failure.

## TypeScript

The package ships with type definitions and exports its public types:

```ts
import {
  type CallOptions,
  type DeepLinkOptions,
  type PhoneInput,
  type ShareOptions,
  type TextMessageOptions,
  type TrackedOptions,
  type UtmParams,
  type WebOptions,
  textMessage,
} from 'open-zap';
```
