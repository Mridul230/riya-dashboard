"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

export function SessionBar({
  onReplay,
  isLive,
  runId,
  hasStarted,
}: {
  onReplay: () => void;
  isLive?: boolean;
  runId?: number;
  hasStarted?: boolean;
}) {
  const [now, setNow] = useState("");
  const [startTs, setStartTs] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const update = () =>
      setNow(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );

    update();

    const id = setInterval(update, 1000);

    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    if (startTs !== null) {
      setElapsed(Math.max(0, Date.now() - startTs));
      timer = setInterval(() => setElapsed(Math.max(0, Date.now() - (startTs ?? Date.now()))), 1000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [startTs]);

  /* When live becomes true, initialize a session timer unless already set. */
  useEffect(() => {
    if ((isLive || hasStarted) && startTs === null) {
      setStartTs(Date.now());
    }
  }, [isLive, hasStarted, startTs]);

  const formatElapsed = (ms: number) => {
    const total = Math.floor(ms / 1000);
    const hrs = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const secs = Math.floor(total % 60)
      .toString()
      .padStart(2, "0");

    return hrs > 0 ? `${hrs}:${mins}:${secs}` : `${mins}:${secs}`;
  };

  return (
    <header className="flex h-[88px] items-center justify-between border-b border-white/8 px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/6 bg-white/[0.02]">
            <span className="font-mono text-sm font-semibold text-ink-100">NA</span>
          </div>

          <div className="flex flex-col">
            <span className="text-sm font-semibold text-ink-100">NexovAI</span>
            <span className="mt-0.5 text-xs text-ink-500">Ambient ED Voice Agent</span>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-3 rounded-md border border-white/6 bg-white/[0.01] px-3 py-2">
          <span className="font-mono text-xs text-ink-500">Bay 4</span>
          <span className="text-xs text-ink-400">·</span>
          <span className="font-mono text-xs text-ink-500">ED Triage</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 sm:flex">
          <span
              aria-hidden
              className={`h-2 w-2 rounded-full ${
                isLive ? "bg-listening" : "bg-ink-500"
              }`}
          />

          <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink-500">
            {isLive ? "LIVE" : "READY"}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <span className="font-mono text-sm tabular-nums text-ink-500">{now}</span>
          <span className="font-mono text-xs text-ink-500">{startTs ? `Duration ${formatElapsed(elapsed)}` : "Session not started"}</span>
        </div>

        <button
          onClick={onReplay}
          aria-label="Replay demo session"
          className="group flex items-center gap-2 rounded-md border border-white/8 bg-white/[0.02] px-3 py-2 text-xs font-medium text-ink-300 transition-all duration-150 hover:bg-white/[0.03] active:scale-95"
        >
          <RotateCcw size={14} className="text-ink-400" />
          <span className="text-ink-300">Replay demo</span>
        </button>
      </div>
    </header>
  );
}