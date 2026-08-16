"use client";

import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { RiyaStatus } from "@/lib/session-script";
import { CaseSheetState } from "@/lib/use-session-player";

const STATUS_COPY: Record<RiyaStatus, string> = {
  idle: "Idle",
  listening: "Listening",
  processing: "Processing",
  alerting: "Alerting",
};

const STATUS_COLOR: Record<RiyaStatus, string> = {
  idle: "var(--riya-idle)",
  listening: "var(--riya-listening)",
  processing: "var(--riya-processing)",
  alerting: "var(--riya-alert)",
};

const STATUS_DETAIL: Record<RiyaStatus, string> = {
  idle: "Ready for intake",
  listening: "Capturing conversation",
  processing: "Structuring patient data",
  alerting: "Critical finding detected",
};

const STATUS_LABEL: Record<RiyaStatus, string> = {
  idle: "STANDBY",
  listening: "ACTIVE",
  processing: "ANALYZING",
  alerting: "ATTENTION",
};

export function RiyaWidget({
  status,
  caseSheet,
}: {
  status: RiyaStatus;
  caseSheet?: CaseSheetState;
}) {
  const color = STATUS_COLOR[status];

  const isIdle = status === "idle";
  const isAlert = status === "alerting";
  const isProcessing = status === "processing";

  const ariaLive = isAlert ? "assertive" : isIdle ? "off" : "polite";
  const reduceMotion = useReducedMotion();

  // Derive concise findings from the caseSheet vitals
  const vitalsList = caseSheet && caseSheet.vitals ? Object.values(caseSheet.vitals) : [];
  const critical = vitalsList.filter((v) => v.severity === "critical");
  const caution = vitalsList.filter((v) => v.severity === "caution");
  const normal = vitalsList.filter((v) => v.severity !== "critical" && v.severity !== "caution");

  const orderedFindings = [...critical, ...caution, ...normal].slice(0, 2);

  const insightText = orderedFindings.length
    ? orderedFindings.map((f) => `${f.label} ${f.value}`).join("; ")
    : "No acute vitals available";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.35,
        ease: "easeOut",
      }}
      className="fixed bottom-6 right-6 z-50 w-[260px] overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] shadow-xl riya-dock-safe-area"
      role="status"
      aria-live={ariaLive}
      aria-label={`RIYA status: ${STATUS_COPY[status]}`}
      style={{
        boxShadow: isAlert
          ? `0 0 35px rgba(255, 82, 82, 0.18)`
          : `0 12px 40px rgba(0, 0, 0, 0.35)`,
      }}
    >
      {/* Set global state for UI to react (used by action highlighting) */}
      <script
        dangerouslySetInnerHTML={{
          __html: `document.documentElement.dataset.riyaState = '${status}';`,
        }}
      />
      {/* Top status line */}
      <div className="flex items-center justify-between border-b border-white/5 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <motion.span
            animate={reduceMotion ? (isIdle ? { opacity: 0.7 } : { opacity: 1 }) : (isIdle ? { opacity: 0.7 } : { opacity: [0.45, 1, 0.45] })}
            transition={reduceMotion ? { duration: 0 } : {
              duration: isAlert ? 0.7 : 1.8,
              repeat: isIdle ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: color,
            }}
          />

          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-500">
            RIYA AI
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.span
            key={status}
            initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 3 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            className="font-mono text-[9px] uppercase tracking-[0.12em]"
            style={{
              color,
            }}
          >
            {STATUS_LABEL[status]}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Main content */}
      <div className="flex items-center gap-4 px-4 py-4">
        {/* Agent orb */}
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          {/* Outer ambient ring */}
          {!isIdle && (
            <motion.div
              key={`outer-${status}`}
              initial={reduceMotion ? { opacity: 0.25, scale: 1 } : { opacity: 0, scale: 0.8 }}
              animate={reduceMotion ? { opacity: 0.25, scale: 1 } : {
                opacity: [0.25, 0, 0.25],
                scale: isAlert
                  ? [0.9, 1.65, 0.9]
                  : isProcessing
                    ? [0.9, 1.35, 0.9]
                    : [0.9, 1.25, 0.9],
              }}
              transition={reduceMotion ? { duration: 0 } : {
                duration: isAlert
                  ? 0.8
                  : isProcessing
                    ? 1.1
                    : 1.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute inset-0 rounded-full"
              style={{
                backgroundColor: color,
              }}
            />
          )}

          {/* Inner ring */}
          <motion.div
            animate={reduceMotion ? { scale: 1 } : (
              isIdle
                ? { scale: 1 }
                : isProcessing
                  ? { scale: [1, 0.9, 1] }
                  : { scale: [1, 1.07, 1] }
            )}
            transition={reduceMotion ? { duration: 0 } : {
              duration: isProcessing ? 0.75 : 2,
              repeat: isIdle ? 0 : Infinity,
              ease: "easeInOut",
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border"
            style={{
              borderColor: `${color}55`,
              backgroundColor: `${color}0D`,
            }}
          >
            {/* Core */}
            <motion.div
              animate={reduceMotion ? { scale: 1 } : {
                scale: isAlert
                  ? [1, 1.15, 1]
                  : isProcessing
                    ? [1, 0.8, 1]
                    : isIdle
                      ? 1
                      : [1, 1.06, 1],
              }}
              transition={reduceMotion ? { duration: 0 } : {
                duration: isAlert
                  ? 0.6
                  : isProcessing
                    ? 0.7
                    : 1.8,
                repeat: isIdle ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="h-4 w-4 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 ${isAlert ? 18 : 10}px ${color}`,
              }}
            />
          </motion.div>
        </div>

        {/* Status information */}
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={{
                opacity: 0,
                x: 6,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: -6,
              }}
              transition={{
                duration: 0.2,
              }}
            >
              <div
                className="text-sm font-semibold"
                style={{
                  color: isIdle
                    ? "var(--ink-200)"
                    : color,
                }}
              >
                {STATUS_COPY[status]}
              </div>

              <div className="mt-1 truncate text-[10px] leading-relaxed text-ink-500">
                {STATUS_DETAIL[status]}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Activity indicator */}
      {!isIdle && (
        <div className="px-4 pb-3">
          <div className="h-1 overflow-hidden rounded-full bg-white/5">
            <motion.div
              animate={reduceMotion ? { x: 0 } : { x: ["-100%", "100%"] }}
              transition={reduceMotion ? { duration: 0 } : {
                duration: isAlert
                  ? 0.9
                  : isProcessing
                    ? 1.3
                    : 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-full w-1/3 rounded-full"
              style={{
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      )}

      {/* Alert footer */}
      {isAlert && (
        <motion.div
          initial={reduceMotion ? { opacity: 1, height: 'auto' } : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
          className="border-t border-red-400/10 bg-red-400/[0.04] px-4 py-2.5"
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor: color,
                  }}
                />

                <span className="text-[10px] font-medium text-ink-300">
                  RIYA Insight
                </span>
              </div>

              <div className="mt-2 text-sm font-medium text-ink-100">
                {insightText}
              </div>

              <div className="mt-1 text-[11px] text-ink-500">
                {orderedFindings.length > 0
                  ? "Recommend: 12-lead ECG & prioritize cardiac workup"
                  : "No immediate action recommended"}
              </div>
            </div>

            <div className="shrink-0">
              <button
                className="hdr-md rounded-md border border-white/6 bg-white/[0.02] px-3 py-1 text-[12px]"
                onClick={() => {
                  // focal affordance: scroll to case sheet
                  const el = document.querySelector('[data-panel="case-sheet"]');
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              >
                Open Case Sheet
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}