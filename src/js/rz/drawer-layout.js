// The measuring drawer opens full width; each screen sits in a column that fits it: the guided steps wide (the
// picture beside the question), expert entry at form width, the other screens at the cart's width.
export const COLUMN_CLASS = { guide: 'max-w-6xl', form: 'max-w-3xl', narrow: 'max-w-2xl' };

export function columnFor(screen) {
  if (screen.guide) return 'guide';
  return screen.width === 'form' || screen.width === 'guide' ? screen.width : 'narrow';
}
