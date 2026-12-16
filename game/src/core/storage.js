// Progress kept between visits in localStorage: unlocked scenes, best stars per
// scene, best tour score and the sound setting. Fails quietly where storage is off.

const KEY = 'twinscape.progress.v1';

const EMPTY = { unlocked: 1, stars: {}, bestTour: 0, muted: false, tours: 0 };

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Private mode or storage disabled: progress lasts for this visit only.
  }
}

/** Records a cleared scene: keeps the best stars and unlocks the next scene. */
export function recordClear(progress, levelIndex, stars, levelCount) {
  const id = String(levelIndex);
  progress.stars[id] = Math.max(progress.stars[id] ?? 0, stars);
  progress.unlocked = Math.min(levelCount, Math.max(progress.unlocked, levelIndex + 2));
  saveProgress(progress);
}
