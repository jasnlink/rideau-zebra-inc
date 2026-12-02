/* © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved. */
// Reads the guides' hidden ID back from a copied drawing: node docs/redesign/animations/watermark.mjs <file>…
// A file is an SVG, an HTML page or a script output holding a frame's paths. Prints the ID, or that none was found.
// Screenshots and recordings carry "rideauzebra.ca" at 0.6% opacity across the frame instead (about one shade):
// pull the levels tight around the wall's tone (Levels: black point 240, white point 250, or so) and the words show.
// Copied code: look for the code word, rz-guide-kit-4c1e7a, and the tape's 7th mark, 0.013 in longer than its
// neighbours.
import { readFileSync } from 'node:fs';
import { kitContext } from './kit.mjs';

const P = kitContext().RZParts;
const files = process.argv.slice(2);
if (!files.length) { console.error('usage: watermark.mjs <file>…'); process.exit(2); }
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  // each <svg> on its own (a page may hold many); the whole text when there are none
  const parts = text.match(/<svg[\s\S]*?<\/svg>/g) || [text];
  const found = parts.map((p) => P.watermarkId(p)).filter((v) => v !== null);
  console.log(f + ': ' + (found.length ? `Rideau Zebra guide drawing, ID 0x${found[0].toString(16)} (${found.length} of ${parts.length} drawings)` : 'no hidden ID found'));
  if (text.includes(P.CODE_WORD)) console.log(f + ': holds the code word ' + P.CODE_WORD);
}
