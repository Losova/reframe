import { getStage } from '../lib/animation.js';

export default function StageBanner({ stageId }) {
  const stage = getStage(stageId);

  return (
    <section
      aria-label={`Review stage: ${stage.label}`}
      className="rounded-[1.5rem] border border-amber-300/20 bg-amber-300/[0.06] p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="label text-amber-100">Review stage</p>
          <p className="mt-2 text-xl font-semibold text-white">{stage.label}</p>
        </div>
        <dl className="grid flex-1 gap-4 text-sm leading-7 sm:max-w-2xl sm:grid-cols-2">
          <div>
            <dt className="label">Please focus on</dt>
            <dd className="mt-1 text-stone-200">{stage.judging}</dd>
          </div>
          <div>
            <dt className="label">Not under review yet</dt>
            <dd className="mt-1 text-stone-400">{stage.notJudging}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
