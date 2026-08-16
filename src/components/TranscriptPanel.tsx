"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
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

const SPEAKER_META: Record<Speaker, string> = {
  clinician: "CARE TEAM",
  patient: "PATIENT",
  riya: "AMBIENT AI",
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
  const formatTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const sec = Math.floor(s % 60)
      .toString()
      .padStart(2, "0");

    return h > 0 ? `${h}:${m}:${sec}` : `${m}:${sec}`;
  };
  const STATUS_BADGE: Record<RiyaStatus, { label: string; color: string }> = {
    idle: { label: "READY", color: "var(--riya-idle)" },
    listening: { label: "LISTENING", color: "var(--riya-listening)" },
    processing: { label: "PROCESSING", color: "var(--riya-processing)" },
    alerting: { label: "ALERT", color: "var(--riya-alert)" },
  };
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  /*
   * Automatically follow new transcript messages.
   */
  useEffect(() => {
    const container = scrollRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [transcript.length]);

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-ink-100">AMBIENT LISTENER</h2>

              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]"
                style={{
                  backgroundColor: `${STATUS_BADGE[status].color}10`,
                  color: STATUS_BADGE[status].color,
                  border: `1px solid ${STATUS_BADGE[status].color}22`,
                }}
              >
                {STATUS_BADGE[status].label}
              </motion.span>
            </div>

            <p className="mt-1 text-xs text-ink-500">Live transcript · session-only, no login</p>
          </div>

          <Waveform active={status === "listening" || status === "alerting"} color="var(--riya-listening)" />
        </div>
      </div>

      {/* =====================================================
          TRANSCRIPT
      ===================================================== */}

      <div
        ref={scrollRef}
        role="log"
        aria-live={status === "idle" ? "off" : "polite"}
        aria-label="Live transcript"
        className="scrollbar-thin flex-1 overflow-y-auto px-5 py-5"
      >
        <AnimatePresence initial={false}>
          {transcript.map((line, index) => {
            const isPatient = line.speaker === "patient";
            const isRiya = line.speaker === "riya";
            const isLatest = index === transcript.length - 1;

            return (
              <motion.div
                key={line.id}
                  initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.35,
                    ease: "easeOut",
                  }}
                className={`mb-5 flex ${
                  isPatient
                    ? "justify-end"
                    : "justify-start"
                }`}
                role="article"
                aria-label={`${SPEAKER_LABEL[line.speaker]} message`}
              >
                <div
                  className={`max-w-[88%] ${
                    isPatient
                      ? "items-end"
                      : "items-start"
                  } flex flex-col`}
                >
                  {/* Speaker metadata with timestamp */}
                  <div className={`mb-1.5 flex items-center gap-2 ${isPatient ? "flex-row-reverse" : ""}`}>
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em]" style={{ color: SPEAKER_COLOR[line.speaker] }}>
                      {SPEAKER_LABEL[line.speaker]}
                    </span>

                    <span className="h-1 w-1 rounded-full bg-white/10" />

                    <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-ink-600">{SPEAKER_META[line.speaker]}</span>

                    <span className={`ml-2 font-mono text-[10px] text-ink-600 ${isPatient ? "mr-0" : "ml-2"}`}>{formatTime(line.t)}</span>
                  </div>

                  {/* Message */}
                  <div
                    className={`relative rounded-xl border ${
                      isRiya
                        ? "border-listening/25 bg-listening/[0.07]"
                        : isPatient
                          ? "border-white/10 bg-white/[0.035]"
                          : "border-transparent"
                    } ${
                      isPatient
                        ? "rounded-tr-sm"
                        : isRiya
                          ? "rounded-tl-sm"
                          : ""
                    } px-3.5 py-2.5`}
                  >
                    {/* RIYA indicator */}
                    {isRiya && (
                      <div
                        className="absolute left-0 top-2.5 h-[calc(100%-20px)] w-[2px] rounded-full"
                        style={{
                          backgroundColor:
                            "var(--riya-listening)",
                        }}
                      />
                    )}

                    <p
                      className={`text-[14px] leading-relaxed ${
                        isRiya
                          ? "pl-1 text-listening"
                          : "text-ink-200"
                      }`}
                    >
                      {line.text}
                    </p>
                  </div>

                  {/* Latest indicator */}
                  {isLatest &&
                    status !== "idle" && (
                      <motion.div
                        initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`mt-1.5 flex items-center gap-1.5 ${
                          isPatient
                            ? "justify-end"
                            : ""
                        }`}
                      >
                        <motion.span
                          animate={reduceMotion ? { opacity: 1 } : { opacity: [0.35, 1, 0.35] }}
                          transition={reduceMotion ? { duration: 0 } : {
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="h-1 w-1 rounded-full bg-listening"
                        />

                        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-ink-600">
                          Latest
                        </span>
                      </motion.div>
                    )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* =================================================
            EMPTY / READY STATE
        ================================================= */}

        {transcript.length === 0 && (
          <motion.div
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.5,
            }}
            className="flex h-full min-h-[420px] items-center justify-center"
          >
            <div className="flex max-w-sm flex-col items-center text-center">
              {/* Ambient indicator */}
              <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                <motion.div
                  animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.25, 0.08, 0.25],
                  }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    backgroundColor:
                      "var(--riya-listening)",
                  }}
                />

                <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#0c111a]">
                  <span className="h-2.5 w-2.5 rounded-full bg-ink-500" />
                </div>
              </div>

              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-500">
                Ready for intake
              </span>

              <h3 className="mt-2 text-base font-medium text-ink-200">
                Ambient session is ready
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-500">
                Simulate a live ED triage session with
                transcript and case-sheet updates.
              </p>

              {/* Start button */}
              <button
                onClick={onStart}
                className="mt-6 flex items-center gap-2 rounded-full border border-listening/40 bg-listening/10 px-5 py-2.5 text-sm font-medium text-listening transition-all duration-200 hover:border-listening hover:bg-listening/20 hover:shadow-[0_0_24px_rgba(69,214,196,0.12)] active:scale-95"
              >
                <span className="text-[11px]">
                  ▶
                </span>

                Start Demo
              </button>

              {/* Environment info */}
              <div className="mt-4 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-600">
                <span className="h-1.5 w-1.5 rounded-full bg-ink-600" />

                <span>
                  No login
                </span>

                <span className="text-ink-700">
                  ·
                </span>

                <span>
                  No microphone
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}