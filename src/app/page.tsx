"use client";

import { useSessionPlayer } from "@/lib/use-session-player";
import { SessionBar } from "@/components/SessionBar";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { CaseSheetPanel } from "@/components/CaseSheetPanel";
import { RiyaWidget } from "@/components/RiyaWidget";
import { VitalsPanel } from "@/components/VitalsPanel";

export default function Home() {
  const { status, transcript, caseSheet, replay, runId, hasStarted } = useSessionPlayer();

  const isLive = status !== "idle";

  return (
    <div className="min-h-screen bg-[#070B12] text-white">
      {/* Top command bar */}
      <SessionBar
        onReplay={replay}
        isLive={isLive}
        runId={runId}
        hasStarted={hasStarted}
      />

      {/* Clinical command center */}
      <div className="mx-auto flex h-[calc(100vh-88px)] max-w-[1800px] gap-4 px-4 pb-4 sm:px-6 lg:px-8">
        {/* LEFT SIDEBAR */}
        <aside className="hidden w-60 shrink-0 flex-col gap-4 lg:flex">
          <div className="sticky top-6 flex flex-col gap-3">
            <div className="rounded-md border border-white/8 bg-white/[0.02] p-3">
              <div className="font-semibold text-ink-100">RIYA</div>
              <div className="mt-1 text-xs text-ink-500">Ambient ED Agent</div>
            </div>

            <div className="rounded-md border border-white/8 bg-white/[0.02] p-3">
              <div className="font-mono text-xs text-ink-500">Sessions</div>
              <div className="mt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-ink-100">Bay 4 — Trauma</div>
                  <div className="font-mono text-xs text-ink-500">Live</div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-sm text-ink-300">Bay 2 — Cardiac obs</div>
                  <div className="font-mono text-xs text-ink-500">2h</div>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN COLUMNS */}
        <main className="clinical-main flex-1 grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr_560px]">
          {/* Vitals column */}
          <div className="min-h-0">
            <VitalsPanel caseSheet={caseSheet} status={status} />
          </div>

          {/* Transcript column */}
          <div className="min-h-0">
            <TranscriptPanel transcript={transcript} status={status} onStart={replay} />
          </div>

          {/* Case sheet column */}
          <div className="min-h-0">
            <CaseSheetPanel caseSheet={caseSheet} status={status} />
          </div>
        </main>
      </div>

      {/* Persistent RIYA command dock */}
      <RiyaWidget status={status} caseSheet={caseSheet} />
    </div>
  );
}