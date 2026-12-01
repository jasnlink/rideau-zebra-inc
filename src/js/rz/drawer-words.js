// The measuring drawer's words for a curtain: its naming and done screens say curtain where a blind's say blind
// (S.curtain.name / S.curtain.done over S.name / S.done). S is the "measure" locale block (#rz-measure-strings).
export function drawerWords(S, kind) {
  if (kind !== 'curtain' || !S.curtain) return S;
  return { ...S, name: { ...S.name, ...(S.curtain.name || {}) }, done: { ...S.done, ...(S.curtain.done || {}) } };
}
