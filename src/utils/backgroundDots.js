/** The drifting dots now on the page, so that the theme change can spread from them. */
const backgrounds = new Set();

/** `read` returns { box, dots }: where the background is on the screen, and its dots. */
export function shareDots(read) {
  backgrounds.add(read);
  return () => backgrounds.delete(read);
}

export const readBackgrounds = () =>
  [...backgrounds].map((read) => read()).filter(({ box }) => box.width && box.height);
