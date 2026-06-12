"use client";

export type PipelineStage = { label: string; done: boolean };

// Live progress derived from which JSON fields have actually streamed in —
// not a fake timer.
export function Pipeline({ stages, finished }: { stages: PipelineStage[]; finished: boolean }) {
  const activeIdx = stages.findIndex((s) => !s.done);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <ol className="space-y-2.5">
        {stages.map((s, i) => {
          const state = finished || s.done ? "done" : i === activeIdx ? "active" : "todo";
          return (
            <li key={s.label} className="flex items-center gap-3 text-sm">
              {state === "done" ? (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-corgi-500 text-[10px] font-bold text-white">
                  ✓
                </span>
              ) : state === "active" ? (
                <span className="relative flex h-5 w-5 items-center justify-center">
                  <span className="absolute h-3 w-3 animate-ping rounded-full bg-corgi-500 opacity-40" />
                  <span className="h-2.5 w-2.5 rounded-full bg-corgi-500" />
                </span>
              ) : (
                <span className="h-5 w-5 rounded-full border-2 border-gray-200" />
              )}
              <span
                className={
                  state === "done"
                    ? "font-medium text-gray-700"
                    : state === "active"
                      ? "font-semibold text-ink"
                      : "text-gray-400"
                }
              >
                {s.label}
                {state === "active" ? "…" : ""}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
