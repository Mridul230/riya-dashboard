
"use client";

import { useSessionPlayer } from "@/lib/use-session-player";
import { SessionBar } from "@/components/SessionBar";
import { TranscriptPanel } from "@/components/TranscriptPanel";
import { CaseSheetPanel } from "@/components/CaseSheetPanel";
import { RiyaWidget } from "@/components/RiyaWidget";

export default function Home() {
  const {
    status,
    transcript,
    caseSheet,
    replay,
  } = useSessionPlayer();

  const isLive = status !== "idle";

  return (
    <div className="min-h-screen bg-background">
      <SessionBar
        onReplay={replay}
        isLive={isLive}
      />

      <main className="grid h-[calc(100vh-88px)] grid-cols-1 gap-5 px-8 pb-8 md:grid-cols-2">
       <TranscriptPanel
  transcript={transcript}
  status={status}
  onStart={replay}
/>

       <CaseSheetPanel
  caseSheet={caseSheet}
    status={status}
/>
      </main>

      <RiyaWidget status={status} />
    </div>
  );
}