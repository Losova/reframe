import { formatFrame } from '../lib/animation.js';
import { formatTimestampMs } from '../lib/time.js';

const SPEED_OPTIONS = [0.25, 0.5, 1];

const TOOL_OPTIONS = [
  { id: 'none', label: 'View' },
  { id: 'pen', label: 'Pen' },
  { id: 'circle', label: 'Circle' },
  { id: 'arrow', label: 'Arrow' }
];

export default function VideoReviewStage({
  activeTool,
  canvasContainerRef,
  canvasRef,
  currentFrame,
  currentTimestampMs,
  fps,
  isPaused,
  lastFrame,
  onPause,
  onPlay,
  onPlaybackRateChange,
  onResumePlayback,
  onSeeked,
  onStepFrames,
  onToolSelect,
  playbackRate,
  videoRef,
  videoUrl
}) {
  return (
    <div className="space-y-4">
      {isPaused ? (
        <div className="rounded-[1.5rem] border border-amber-300/20 bg-amber-300/[0.07] p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="label text-amber-100">Annotation Tools</p>
              <p className="mt-2 text-sm leading-7 text-stone-200">
                Paused at{' '}
                <span className="mono">{formatTimestampMs(currentTimestampMs)}</span>.
                Pick a tool to draw on this frame group.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {TOOL_OPTIONS.map((tool) => (
                <button
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    activeTool === tool.id
                      ? 'border-amber-200 bg-amber-100 text-stone-950'
                      : 'border-stone-700 bg-black/25 text-stone-200 hover:border-amber-200/30 hover:bg-white/[0.04]'
                  }`}
                  key={tool.id}
                  onClick={() => onToolSelect(tool.id)}
                  type="button"
                >
                  {tool.label}
                </button>
              ))}
              <button
                className="rounded-full border border-cyan-200/30 bg-cyan-300/[0.12] px-4 py-2 text-sm font-medium text-cyan-50 transition hover:border-cyan-100/60 hover:bg-cyan-300/[0.18]"
                onClick={onResumePlayback}
                type="button"
              >
                Resume playback
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-[1.5rem] border border-stone-700/70 bg-black/25 px-5 py-4">
          <p className="label">Playback</p>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            Annotations appear automatically as the playhead crosses their saved
            timestamps. Pause anytime to add more notes.
          </p>
        </div>
      )}

      <div
        aria-label="Frame controls"
        className="flex flex-wrap items-center gap-3 rounded-[1.5rem] border border-stone-700/70 bg-black/25 px-4 py-3"
        role="group"
      >
        <div className="mr-auto">
          <p className="label">Frame</p>
          <p className="mono mt-1 text-lg text-amber-100">
            {formatFrame(currentFrame)}
            <span className="text-stone-500"> / {formatFrame(lastFrame)}</span>
            <span className="ml-3 text-xs text-stone-500">{fps} fps</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            aria-label="Back 10 frames"
            className="mono rounded-full border border-stone-700 px-3 py-2 text-xs text-stone-200 transition hover:border-amber-200/40 hover:text-amber-100"
            onClick={() => onStepFrames(-10)}
            type="button"
          >
            -10
          </button>
          <button
            aria-label="Previous frame"
            className="mono rounded-full border border-stone-700 px-3 py-2 text-xs text-stone-200 transition hover:border-amber-200/40 hover:text-amber-100"
            onClick={() => onStepFrames(-1)}
            type="button"
          >
            -1
          </button>
          <button
            aria-label="Next frame"
            className="mono rounded-full border border-stone-700 px-3 py-2 text-xs text-stone-200 transition hover:border-amber-200/40 hover:text-amber-100"
            onClick={() => onStepFrames(1)}
            type="button"
          >
            +1
          </button>
          <button
            aria-label="Forward 10 frames"
            className="mono rounded-full border border-stone-700 px-3 py-2 text-xs text-stone-200 transition hover:border-amber-200/40 hover:text-amber-100"
            onClick={() => onStepFrames(10)}
            type="button"
          >
            +10
          </button>
        </div>

        <div aria-label="Playback speed" className="flex items-center gap-2" role="group">
          {SPEED_OPTIONS.map((speed) => (
            <button
              aria-pressed={playbackRate === speed}
              className={`mono rounded-full border px-3 py-2 text-xs transition ${
                playbackRate === speed
                  ? 'border-amber-200 bg-amber-100 text-stone-950'
                  : 'border-stone-700 text-stone-200 hover:border-amber-200/40 hover:text-amber-100'
              }`}
              key={speed}
              onClick={() => onPlaybackRateChange(speed)}
              type="button"
            >
              {speed}x
            </button>
          ))}
        </div>

        <p className="w-full text-xs text-stone-500">
          Left and right arrow keys step one frame. Hold Shift to step ten.
        </p>
      </div>

      <div
        className="relative aspect-video overflow-hidden rounded-[1.5rem] border border-stone-700/80 bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]"
        ref={canvasContainerRef}
      >
        <video
          className="absolute inset-0 h-full w-full bg-black object-contain"
          controls
          onLoadedMetadata={onSeeked}
          onPause={onPause}
          onPlay={onPlay}
          onSeeked={onSeeked}
          playsInline
          preload="metadata"
          ref={videoRef}
          src={videoUrl}
        />

        <div
          className={`absolute inset-0 z-10 ${
            isPaused && activeTool !== 'none' ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <canvas ref={canvasRef} />
        </div>

        <div className="pointer-events-none absolute left-4 top-4 z-20 rounded-full border border-stone-700 bg-black/55 px-4 py-2 text-xs uppercase tracking-[0.24em] text-stone-200 backdrop-blur">
          {isPaused ? 'Paused / annotate' : 'Playing / review'}
        </div>
      </div>
    </div>
  );
}
