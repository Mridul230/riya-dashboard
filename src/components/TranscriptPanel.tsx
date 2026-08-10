"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RiyaStatus,
  Speaker,
  TranscriptEvent,
} from "@/lib/session-script";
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
  onStart,
}: {
  transcript: TranscriptEvent[];
  status: RiyaStatus;
  onStart: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [transcript.length]);

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            Ambient Listener
          </h2>

          <p className="mt-1 text-sm text-ink-100">
            Live transcript · session-only, no login
          </p>
        </div>

        <Waveform
          active={status === "listening" || status === "alerting"}
          color="var(--riya-listening)"
        />
      </div>

      <div
        ref={scrollRef}
        className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5"
      >
        <AnimatePresence initial={false}>
          {transcript.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                ease: "easeOut",
              }}
              className={`mb-4 flex flex-col ${
                line.speaker === "patient"
                  ? "items-end text-right"
                  : "items-start"
              }`}
            >
              <span
                className="font-mono text-[10px] uppercase tracking-[0.14em]"
                style={{
                  color: SPEAKER_COLOR[line.speaker],
                }}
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
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex h-full min-h-[420px] items-center justify-center"
          >
            <div className="flex max-w-sm flex-col items-center text-center">
              <motion.div
                animate={{
                  boxShadow: [
                    "0 0 0px rgba(69,214,196,0)",
                    "0 0 18px rgba(69,214,196,0.15)",
                    "0 0 0px rgba(69,214,196,0)",
                  ],
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]"
              >
                <span className="h-3 w-3 rounded-full bg-ink-500" />
              </motion.div>

              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-500">
                Ready for intake
              </span>

              <h3 className="mt-2 text-base font-medium text-ink-200">
                Ambient session is ready
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-500">
                Simulate a live ED triage session with transcript and
                case-sheet updates.
              </p>

              <button
                onClick={onStart}
                className="mt-6 flex items-center gap-2 rounded-full border border-listening/40 bg-listening/10 px-5 py-2.5 text-sm font-medium text-listening transition-all duration-200 hover:border-listening hover:bg-listening/20 hover:shadow-[0_0_24px_rgba(69,214,196,0.12)] active:scale-95"
              >
                <span className="text-xs">▶</span>
                Start Demo
              </button>

              <div className="mt-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-500">
                <span className="h-1.5 w-1.5 rounded-full bg-ink-500" />
                No login · No microphone required
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}