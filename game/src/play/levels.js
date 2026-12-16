// The tour: one level per scene, each with more differences, subtler kinds of change
// and less time per difference than the one before. Expert mode reworks every level.

export const TOUR = [
  { sceneId: 'lighthouse-cove', diffs: 5, time: 100, subtlety: 0.0, hints: 3, ops: ['remove', 'add', 'recolor', 'variant', 'resize'] },
  { sceneId: 'lantern-market', diffs: 6, time: 100, subtlety: 0.25, hints: 3, ops: ['remove', 'add', 'recolor', 'variant', 'resize', 'flip'] },
  { sceneId: 'coral-reef', diffs: 7, time: 105, subtlety: 0.45, hints: 3, ops: ['remove', 'add', 'recolor', 'variant', 'resize', 'flip', 'shift'] },
  { sceneId: 'alpine-village', diffs: 7, time: 95, subtlety: 0.65, hints: 2, ops: ['remove', 'add', 'recolor', 'variant', 'resize', 'flip', 'shift', 'rotate'] },
  { sceneId: 'reading-nook', diffs: 8, time: 100, subtlety: 0.85, hints: 2, ops: ['remove', 'add', 'recolor', 'variant', 'resize', 'flip', 'shift', 'rotate'] },
];

/** The level at `index` of the tour, made harder in expert mode. */
export function levelAt(index, expert = false) {
  const base = TOUR[index];
  if (!expert) return { ...base, index, expert: false };
  return {
    ...base,
    index,
    expert: true,
    diffs: base.diffs + 2,
    time: Math.round(base.time * 0.9),
    subtlety: Math.min(1, base.subtlety + 0.35),
    hints: 1,
    ops: ['remove', 'add', 'recolor', 'variant', 'resize', 'flip', 'shift', 'rotate'],
  };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function describeLevel(level) {
  return `${level.diffs} differences · ${formatClock(level.time)} · ${level.hints} hint${level.hints === 1 ? '' : 's'}`;
}
