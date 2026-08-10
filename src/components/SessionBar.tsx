"use client";

import { useEffect, useState } from "react";

export function SessionBar({ onReplay }: { onReplay: () => void }) {
  const [now, setNow] = useState<string>("");

  useEffect(() => {
    const update = () =>
      setNow(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex items-center justify-between px-8 py-5">
      <div className="flex items-center gap-3">
        <div className="h-2 w-2 rounded-full bg-listening shadow-[0_0_8px_var(--riya-listening)]" />
        <div>
          <h1 className="text-[15px] font-semibold tracking-tight">Bay 4 · ED Triage</h1>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-500">
            Session-based · no login required
          </p>
        </div>
      </div>

      <div className="flex items-center gap-5">
        <span className="font-mono text-sm text-ink-500 tabular-nums">{now}</span>
        <button
          onClick={onReplay}
          className="rounded-full border border-hairline px-3.5 py-1.5 text-xs font-medium text-ink-300 transition-colors hover:border-listening/50 hover:text-listening"
        >
          Replay demo session
        </button>
      </div>
    </header>
  );
}
