// Naming a window: a room, then "which one", offered for every window (optional for a room's only window).

export const ROOM_PICKS = ['living', 'bedroom', 'kitchen', 'office', 'bathroom', 'dining'];

// The rooms with a collection of their own ("See all living room blinds"); a patio door has one too.
export const ROOM_COLLECTION = { living: 'living-room-blinds', bedroom: 'bedroom-blinds', office: 'home-office-blinds' };
export function roomKey(win, rooms) {
  if (win.covers === 'patio') return 'patio';
  const fold = (x) => String(x || '').trim().toLowerCase();
  const key = rooms && ROOM_PICKS.find((k) => fold(rooms[k]) === fold(win.room));
  return key && ROOM_COLLECTION[key] ? key : null;
}
// Most common first: a pair, then a third, then windows that don't match.
export const WHICH_PICKS = ['left', 'right', 'centre', 'big', 'small', 'by-door'];

const fold = (s) => (s || '').trim().toLowerCase();

export function whichPicksFor(covers) {
  return covers === 'patio' ? ['patio-door', ...WHICH_PICKS] : WHICH_PICKS;
}

export function displayName({ room, which }) {
  const w = (which || '').trim();
  if (!w) return room;
  return `${room}, ${w.charAt(0).toLowerCase()}${w.slice(1)}`;
}

export function whichTaken(windows, room) {
  return windows.filter((w) => fold(w.room) === fold(room)).map((w) => fold(w.which));
}

export function nameIsFree(windows, { room, which }, exceptId) {
  const name = fold(displayName({ room, which }));
  return !windows.some((w) => w.id !== exceptId && fold(displayName(w)) === name);
}

export function roomCounts(windows) {
  const counts = {};
  for (const w of windows) counts[w.room] = (counts[w.room] || 0) + 1;
  return counts;
}

export function typedRooms(windows, pickLabels) {
  const picks = new Set(pickLabels.map(fold));
  const seen = new Set();
  const out = [];
  for (const w of windows) {
    const k = fold(w.room);
    if (!picks.has(k) && !seen.has(k)) { seen.add(k); out.push(w.room); }
  }
  return out;
}

// Quick entry names several windows at once: a room already used (saved, or by an earlier block) needs its
// "which one", and a full name already in use is taken. One entry per block: null, 'which' or 'taken'.
export function quickNameProblems(blocks, windows) {
  const earlier = [];
  return blocks.map((b) => {
    const all = [...windows, ...earlier];
    let problem = null;
    if (!nameIsFree(all, b)) problem = (b.which || '').trim() ? 'taken' : 'which';
    else if (!(b.which || '').trim() && all.some((w) => fold(w.room) === fold(b.room))) problem = 'which';
    earlier.push({ id: `q${earlier.length}`, room: b.room, which: b.which || '' });
    return problem;
  });
}

// An expert-entry card's header: the window's name once it has a room, until then its place ("Window 2").
export function cardName({ room, which }, i, windowN) {
  return room ? displayName({ room, which: which || '' }) : windowN.replace('{n}', i + 1);
}
