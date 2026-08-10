"use client";

import { motion, AnimatePresence } from "framer-motion";
import { RiyaStatus } from "@/lib/session-script";

const STATUS_COPY: Record<RiyaStatus, string> = {
  idle: "Idle",
  listening: "Listening",
  processing: "Structuring",
  alerting: "Flagged",
};

const STATUS_COLOR: Record<RiyaStatus, string> = {
  idle: "var(--riya-idle)",
  listening: "var(--riya-listening)",
  processing: "var(--riya-processing)",
  alerting: "var(--riya-alert)",
};

export function RiyaWidget({ status }: { status: RiyaStatus }) {
  const color = STATUS_COLOR[status];

  return (
    <div
      className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full border border-hairline bg-surface-1/90 py-2 pl-2 pr-4 shadow-[0_8px_40px_rgba(0,0,0,0.45)] backdrop-blur-md"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-11 w-11 items-center justify-center">
        {/* Ambient rings — breathe when idle/listening, tighten when processing, pulse sharply on alert */}
        <AnimatePresence>
          {status !== "idle" && (
            <motion.span
              key={`ring-${status}`}
              initial={{ opacity: 0.55, scale: 0.6 }}
              animate={{
                opacity: [0.5, 0, 0.5],
                scale: status === "alerting" ? [0.7, 1.5, 0.7] : [0.7, 1.35, 0.7],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: status === "alerting" ? 0.9 : status === "processing" ? 1.1 : 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full"
              style={{ backgroundColor: color }}
            />
          )}
        </AnimatePresence>

        <motion.div
          animate={{
            scale: status === "processing" ? [1, 0.85, 1] : status === "idle" ? 1 : [1, 1.08, 1],
            boxShadow: `0 0 ${status === "alerting" ? 22 : 12}px ${color}`,
          }}
          transition={{
            duration: status === "processing" ? 0.7 : 2.2,
            repeat: status === "idle" ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="relative h-6 w-6 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>

      <div className="flex flex-col leading-tight">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-500">
          RIYA
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={status}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="text-sm font-semibold"
            style={{ color: status === "idle" ? "var(--ink-300)" : color }}
          >
            {STATUS_COPY[status]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
