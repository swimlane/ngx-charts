// Random, so that two copies of the library on one page do not return the same ids.
const prefix = ('0000' + ((Math.random() * Math.pow(36, 4)) << 0).toString(36)).slice(-4);

let count = 0;

/**
 * Generates a short id.
 *
 * Description:
 *   A 4-character alphanumeric sequence, chosen once, followed by a running number.
 *   This should only be used for JavaScript specific models.
 *
 *   Example: `aebgf0`, `aebgf1`
 */
export function id(): string {
  // starts with an 'a' because neo gets mad
  return `a${prefix}${(count++).toString(36)}`;
}
