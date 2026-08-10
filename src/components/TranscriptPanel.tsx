"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RiyaStatus, Speaker, TranscriptEvent } from "@/lib/session-script";
import { Waveform } from "./Waveform";

const SPEAKER_LABEL: Record<Speaker, string> = {
  clinician: "Clinician",
  patient: "Patient",
  riya: "RIYA",
};

const SPEAKER_COLOR: Record<Speaker, string> = {
  clinician: "var(--ink-100)",
  patient: "var(--ink-300)",
  riya: "var(--riya-listening)",
};

export function TranscriptPanel({
  transcript,
  status,
}: {
  transcript: TranscriptEvent[];
  status: RiyaStatus;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [transcript.length]);

  return (
    <section className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-0/60">
      <header className="flex items-center justify-between border-b border-hairline px-5 py-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
            Ambient Listener
          </p>
          <p className="mt-0.5 text-sm text-ink-300">Live transcript · session-only, no login</p>
        </div>
        <Waveform active={status === "listening" || status === "alerting"} color="var(--riya-listening)" />
      </header>

      <div
        ref={scrollRef}
        className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-5 py-5"
      >
        <AnimatePresence initial={false}>
          {transcript.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`flex flex-col ${line.speaker === "patient" ? "items-end text-right" : "items-start"}`}
            >
              <span
                className="font-mono text-[10px] uppercase tracking-[0.14em]"
                style={{ color: SPEAKER_COLOR[line.speaker] }}
              >
                {SPEAKER_LABEL[line.speaker]}
              </span>
              <p
                className={`mt-1 max-w-[85%] text-[15px] leading-relaxed ${
                  line.speaker === "riya"
                    ? "rounded-xl border border-listening/30 bg-listening/10 px-3 py-2 text-listening"
                    : "text-ink-100"
                }`}
              >
                {line.text}
              </p>
            </motion.div>
          ))}
        </AnimatePresence>

        {transcript.length === 0 && (
          <p className="text-sm text-ink-500">Waiting for the conversation to begin…</p>
        )}
      </div>
    </section>
  );
}
