"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

export function SessionBar({
  onReplay,
  isLive,
}: {
  onReplay: () => void;
  isLive: boolean;
}) {
  const [now, setNow] = useState("");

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

  return (
    <header className="flex h-[88px] items-center justify-between border-b border-white/10 px-8">
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-ink-100">
          Bay 4 · ED Triage
        </span>

        <span className="mt-1 text-xs text-ink-500">
          Session-based · no login required
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 sm:flex">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isLive
                ? "animate-pulse bg-listening"
                : "bg-ink-500"
            }`}
          />

          <span className="font-mono text-xs uppercase tracking-[0.12em] text-ink-500">
            {isLive ? "Live session" : "Ready"}
          </span>
        </div>

        <span className="font-mono text-sm tabular-nums text-ink-500">
          {now}
        </span>

        <button
          onClick={onReplay}
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-ink-300 transition-all duration-200 hover:border-listening/50 hover:bg-listening/10 hover:text-listening active:scale-95"
        >
          <RotateCcw
            size={13}
            className="transition-transform duration-300 group-hover:rotate-[-45deg]"
          />

          Replay demo
        </button>
      </div>
    </header>
  );
}