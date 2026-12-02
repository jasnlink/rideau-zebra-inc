// Expert entry's pure parts the drawer's form leans on: whose names a block is checked against, and the block an
// expert window is edited in.
import { othersOfKind } from './same-window.js';

// The named windows a block's name must not clash with: the other blinds (a blind may share its window's name with
// that window's curtain), never the window being edited.
export function expertNameRivals(windows, editId) {
  return othersOfKind(windows, { id: editId, mount: 'inside' });
}

// The one block an expert window is edited in. `typed` writes a size as the form shows it; a room typed through
// "Other" stays typed (it matches no pick), so the block opens on its text field instead of a blank select.
export function editBlock(win, { rooms, typed }) {
  const measured = win.source === 'expert';
  const r = win.readings || {};
  const size = (v) => (v == null ? '' : typed(v));
  const room = win.room || '';
  return {
    covers: win.covers || 'window', mount: win.mount || 'inside', room, roomOther: !!room && !rooms.includes(room), which: win.which || '',
    w: size(measured && r.width && r.width.length ? r.width[0] : win.width),
    h: size(measured && r.height && r.height.length ? r.height[0] : win.height),
    d: size(win.depth),
    mode: measured ? 'measured' : 'size',
  };
}
