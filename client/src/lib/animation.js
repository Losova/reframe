// Animation specific helpers: pipeline stages and frame math.

export const DEFAULT_FPS = 24;

export const FPS_OPTIONS = [
  { label: '12 fps', value: 12 },
  { label: '24 fps', value: 24 },
  { label: '23.976 fps', value: 23.976 },
  { label: '25 fps', value: 25 },
  { label: '30 fps', value: 30 },
  { label: '60 fps', value: 60 }
];

export const STAGES = [
  {
    id: 'storyboard',
    label: 'Storyboard',
    judging: 'Story clarity, shot choice, and staging.',
    notJudging: 'Drawing quality, color, and motion. Frames are rough on purpose.'
  },
  {
    id: 'animatic',
    label: 'Animatic',
    judging: 'Timing of the whole sequence, shot length, and sound.',
    notJudging: 'Final art. Nothing here is final.'
  },
  {
    id: 'blocking',
    label: 'Blocking',
    judging: 'Key poses, timing, and staging.',
    notJudging: 'Smoothness and fine detail. Motion is stepped on purpose.'
  },
  {
    id: 'spline',
    label: 'Spline',
    judging: 'Motion flow, spacing, arcs, and easing.',
    notJudging: 'Small details like fingers and facial tweaks. Those come in polish.'
  },
  {
    id: 'polish',
    label: 'Polish',
    judging: 'Final performance details, overlap, and follow through.',
    notJudging: 'Big timing changes. They are expensive at this point.'
  },
  {
    id: 'lighting',
    label: 'Lighting',
    judging: 'Mood, contrast, color, and readability.',
    notJudging: 'Animation changes. Motion is locked.'
  },
  {
    id: 'render',
    label: 'Render',
    judging: 'Final image quality and technical issues.',
    notJudging: 'Creative changes. They are out of scope now.'
  }
];

export function getStage(stageId) {
  return STAGES.find((stage) => stage.id === stageId) ?? STAGES[2];
}

function safeFps(fps) {
  const value = Number(fps);

  return Number.isFinite(value) && value > 0 ? value : DEFAULT_FPS;
}

// Frame numbers start at 0. The small epsilon keeps a time that lands exactly on
// a frame boundary from rounding down to the previous frame.
export function timeToFrame(seconds, fps = DEFAULT_FPS) {
  const safeSeconds = Math.max(0, Number(seconds) || 0);

  return Math.floor(safeSeconds * safeFps(fps) + 0.0001);
}

// Seek to the middle of a frame so the browser shows that exact frame and not
// its neighbor when the time is rounded.
export function frameToSeekTime(frame, fps = DEFAULT_FPS) {
  return (Math.max(0, frame) + 0.5) / safeFps(fps);
}

export function formatFrame(frame) {
  return `F${String(Math.max(0, frame)).padStart(3, '0')}`;
}

export function totalFrames(durationSeconds, fps = DEFAULT_FPS) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return 0;
  }

  return Math.max(1, Math.round(durationSeconds * safeFps(fps)));
}
