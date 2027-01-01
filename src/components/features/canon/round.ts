/**
 * Node and the browser can differ in the last digit of a sine or cosine, which
 * React reports as a page that does not match its server render. Anything drawn
 * from one is rounded; a hundredth of a unit is far below what can be seen.
 */
export const roundTo = (value: number, digits = 2) => {
  const scale = 10 ** digits;
  return Math.round(value * scale) / scale;
};
