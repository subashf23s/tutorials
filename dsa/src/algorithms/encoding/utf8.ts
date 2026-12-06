/**
 * Minimal UTF-8 codec written from scratch. It rejects malformed input rather
 * than silently replacing it; the tests compare it against TextEncoder.
 */
export function encodeUtf8(text: string): Uint8Array {
  const bytes: number[] = [];

  for (let i = 0; i < text.length; i++) {
    let code = text.charCodeAt(i);

    if (code >= 0xd800 && code <= 0xdbff) {
      const low = text.charCodeAt(i + 1);
      if (low >= 0xdc00 && low <= 0xdfff) {
        code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
        i++;
      } else {
        throw new Error('Lone high surrogate');
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error('Lone low surrogate');
    }

    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }

  return new Uint8Array(bytes);
}

export function decodeUtf8(bytes: Uint8Array): string {
  let output = '';

  for (let i = 0; i < bytes.length; ) {
    const first = bytes[i]!;
    if (first < 0x80) {
      output += String.fromCharCode(first);
      i++;
      continue;
    }

    let code: number;
    let continuation: number;

    if ((first & 0xe0) === 0xc0) {
      code = first & 0x1f;
      continuation = 1;
    } else if ((first & 0xf0) === 0xe0) {
      code = first & 0x0f;
      continuation = 2;
    } else if ((first & 0xf8) === 0xf0) {
      code = first & 0x07;
      continuation = 3;
    } else {
      throw new Error(`Invalid UTF-8 lead byte 0x${first.toString(16)}`);
    }

    if (i + continuation >= bytes.length) throw new Error('Truncated UTF-8 sequence');

    for (let offset = 1; offset <= continuation; offset++) {
      const next = bytes[i + offset]!;
      if ((next & 0xc0) !== 0x80) throw new Error('Invalid UTF-8 continuation byte');
      code = (code << 6) | (next & 0x3f);
    }

    const minimum = continuation === 1 ? 0x80 : continuation === 2 ? 0x800 : 0x10000;
    if (code < minimum) throw new Error('Overlong UTF-8 sequence');
    if (code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
      throw new Error('Invalid Unicode code point');
    }

    output += String.fromCodePoint(code);
    i += continuation + 1;
  }

  return output;
}

/** UTF-16 code units, the thing JavaScript strings actually store. */
export function utf16Units(text: string): number[] {
  return Array.from({ length: text.length }, (_value, index) => text.charCodeAt(index));
}
