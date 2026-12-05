// Animation specific project settings: pipeline stage and frame rate.

export const PROJECT_STAGES = [
  'storyboard',
  'animatic',
  'blocking',
  'spline',
  'polish',
  'lighting',
  'render'
];

export const DEFAULT_STAGE = 'blocking';
export const DEFAULT_FPS = 24;
export const MIN_FPS = 1;
export const MAX_FPS = 120;

const STAGE_SET = new Set(PROJECT_STAGES);

export function normalizeProjectStage(value) {
  return typeof value === 'string' && STAGE_SET.has(value) ? value : DEFAULT_STAGE;
}

// Accepts numbers or numeric strings such as "23.976". Anything outside a sane
// frame rate range falls back to 24 so a bad upload never breaks frame math.
export function normalizeFps(value) {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(value);

  if (!Number.isFinite(parsed) || parsed < MIN_FPS || parsed > MAX_FPS) {
    return DEFAULT_FPS;
  }

  return Math.round(parsed * 1000) / 1000;
}

const STAGE_FOCUS = {
  storyboard: 'story clarity, shot choice, and staging. Drawings are rough on purpose.',
  animatic: 'timing of the whole sequence, shot length, and sound. Nothing is final art.',
  blocking:
    'key poses, timing, and staging. Motion is stepped on purpose, so smoothness and fine detail are not under review yet.',
  spline:
    'motion flow, spacing, arcs, and easing. Polish details such as fingers and facial tweaks are still ahead.',
  polish:
    'final performance details, overlap, follow through, and cleanup. Big timing changes are expensive now.',
  lighting: 'mood, contrast, color, and readability of the shot. Animation is locked.',
  render: 'final image quality and technical issues. Creative changes are out of scope.'
};

export function describeStageFocus(stage) {
  return STAGE_FOCUS[normalizeProjectStage(stage)];
}
