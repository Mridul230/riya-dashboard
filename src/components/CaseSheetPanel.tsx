"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import {
  FieldEvent,
  RiyaStatus,
  VitalSeverity,
} from "@/lib/session-script";
import { CaseSheetState } from "@/lib/use-session-player";

const SEVERITY_COLOR: Record<VitalSeverity, string> = {
  normal: "var(--vital-normal)",
  caution: "var(--vital-caution)",
  critical: "var(--vital-critical)",
};

/* =========================================================
   ACTION FIELD
========================================================= */

function ActionField({
  field,
}: {
  field: FieldEvent & { revealedAt: number };
}) {
  const value = field.value.toLowerCase();

  const isPending = value.includes("pending");
  const isStat = value.includes("stat");
  const isProgress = value.includes("progress");
  const isSent = value.includes("sent");

  const statusColor = isStat
    ? "var(--vital-critical)"
    : isPending
      ? "var(--vital-caution)"
      : isSent
        ? "var(--vital-normal)"
        : "var(--ink-300)";

  const statusLabel = isPending
    ? "PENDING"
    : isProgress
      ? "IN PROGRESS"
      : isSent
        ? "SENT"
        : "READY";

  const subtitle = isStat
    ? "Priority action · immediate attention"
    : isPending
      ? "Awaiting completion"
      : isProgress
        ? "Currently being handled"
        : isSent
          ? "Notification delivered"
          : "Action item";

  // Determine if RIYA is currently alerting via global dataset (injected by RiyaWidget)
  const isRiyaAlerting = typeof document !== "undefined" && document.documentElement.dataset.riyaState === "alerting";
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      layout
      initial={reduceMotion ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.45, ease: "easeOut" }}
      className={
        "group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] transition-colors hover:bg-white/[0.045] " +
        (isRiyaAlerting && field.label.toLowerCase().includes("ecg") ? "ring-2 ring-red-500/30" : "")
      }
      role="listitem"
      aria-live="polite"
    >
      {/* Status accent */}
      <div
        className="absolute left-0 top-0 h-full w-[3px]"
        style={{
          backgroundColor: statusColor,
        }}
      />

      <div className="flex items-center gap-4 px-4 py-3.5">
        {/* Icon */}
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border"
          style={{
            borderColor: `${statusColor}40`,
            backgroundColor: `${statusColor}0D`,
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: statusColor,
              boxShadow: isStat
                ? `0 0 10px ${statusColor}`
                : "none",
            }}
          />
        </div>

        {/* Action information */}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium hdr-md">
            {field.label}
          </div>

          <div className="mt-0.5 flex items-center gap-3">
            <div className={"chip " + (isStat ? "chip-critical" : isPending ? "chip-warning" : isSent ? "chip-success" : "chip-info") } aria-hidden>
              <span className="font-mono text-[11px]">{statusLabel}</span>
            </div>

            <div className="truncate text-[11px] text-ink-500">{subtitle}</div>
          </div>
        </div>

        {/* Status */}
        <div
          className="shrink-0 rounded-md border px-2 py-1 font-mono text-[9px] font-medium tracking-[0.08em]"
          style={{
            color: statusColor,
            borderColor: `${statusColor}45`,
            backgroundColor: `${statusColor}0D`,
          }}
          aria-label={`Action status: ${statusLabel}`}
        >
          {statusLabel}
        </div>
      </div>

      {/* Original value */}
      <div className="border-t border-white/5 px-4 py-2">
        <span className="font-mono text-[11px] text-ink-500">
          {field.value}
        </span>
      </div>
    </motion.div>
  );
}

/* =========================================================
   DEMOGRAPHIC FIELD
========================================================= */

function Field({
  field,
}: {
  field: FieldEvent & { revealedAt: number };
}) {
  const reduceMotion = useReducedMotion();
  const color = field.severity
    ? SEVERITY_COLOR[field.severity]
    : "var(--ink-100)";

  const isCritical = field.severity === "critical";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
        backgroundColor: isCritical
          ? "rgba(255, 82, 82, 0.22)"
          : "rgba(69, 214, 196, 0.12)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        backgroundColor: "rgba(69, 214, 196, 0)",
      }}
      transition={{ duration: reduceMotion ? 0 : 0.7, ease: "easeOut" }}
      className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.015] px-3 py-2.5"
    >
      <span className="truncate text-sm text-ink-100">
        {field.label}
      </span>

      <span
        className="ml-4 shrink-0 font-mono text-[13px] font-medium"
        style={{
          color,
        }}
      >
        {field.value}
      </span>
    </motion.div>
  );
}

/* =========================================================
   SECTION
========================================================= */

function Section({
  title,
  fields,
  emptyLabel,
}: {
  title: string;
  fields: (FieldEvent & { revealedAt: number })[];
  emptyLabel: string;
}) {
  return (
    <section>
      <div className="mb-2 px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
        {title}
      </div>

      <div className="space-y-1">
        {fields.length === 0 && (
          <p className="px-3 py-2 text-sm text-ink-500">
            {emptyLabel}
          </p>
        )}

        {fields.map((field) => (
          <Field
            key={`${field.key}-${field.revealedAt}`}
            field={field}
          />
        ))}
      </div>
    </section>
  );
}

/* =========================================================
   CASE SHEET PANEL
========================================================= */

export function CaseSheetPanel({
  caseSheet,
  status,
}: {
  caseSheet: CaseSheetState;
  status: RiyaStatus;
}) {
  const vitals = Object.values(caseSheet.vitals ?? {});

  const demographics = Object.values(
    caseSheet.demographics ?? {},
  );

  const actions = Object.values(
    caseSheet.actions ?? {},
  );

  const isLive = status !== "idle";

  const patientName =
    caseSheet.demographics?.name?.value ?? "Patient";

  const patientAge =
    caseSheet.demographics?.age?.value ?? "";

  /* =======================================================
     AUTO SCROLL REFERENCES
  ======================================================= */

  const lowerContentRef =
    useRef<HTMLDivElement | null>(null);

  const autoScrollingRef =
    useRef(false);

  const userScrolledUpRef =
    useRef(false);

  /* =======================================================
     RESET AUTO SCROLL WHEN NEW DEMO STARTS
  ======================================================= */

  useEffect(() => {
    if (status === "listening") {
      userScrolledUpRef.current = false;

      const container =
        lowerContentRef.current;

      if (container) {
        container.scrollTo({
          top: 0,
          behavior: "auto",
        });
      }
    }
  }, [status]);

  /* =======================================================
     AUTOMATICALLY FOLLOW NEW CASE-SHEET DATA
     
     This runs whenever the number of fields changes.
  ======================================================= */

  useEffect(() => {
    if (status === "idle") {
      return;
    }

    if (userScrolledUpRef.current) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      const container =
        lowerContentRef.current;

      if (!container) {
        return;
      }

      /*
       * Only scroll if there is actually
       * something below the visible area.
       */
      const distanceFromBottom =
        container.scrollHeight -
        container.scrollTop -
        container.clientHeight;

      if (distanceFromBottom <= 20) {
        return;
      }

      autoScrollingRef.current = true;

      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });

      window.setTimeout(() => {
        autoScrollingRef.current = false;
      }, 700);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [
    status,
    vitals.length,
    demographics.length,
    actions.length,
  ]);

  /* =======================================================
     DETECT MANUAL USER SCROLL
  ======================================================= */

  const handleLowerScroll = () => {
    if (autoScrollingRef.current) {
      return;
    }

    const container =
      lowerContentRef.current;

    if (!container) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    /*
     * If recruiter scrolls upward,
     * pause automatic scrolling.
     */
    if (distanceFromBottom > 80) {
      userScrolledUpRef.current = true;
    }

    /*
     * If recruiter reaches the bottom again,
     * allow automatic scrolling to resume.
     */
    else {
      userScrolledUpRef.current = false;
    }
  };

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">

      {/* ===================================================
          HEADER
      =================================================== */}

      <div className="shrink-0 border-b border-white/10">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-100">
              Live Case Sheet
            </h2>

            <p className="mt-1 text-xs text-ink-500">
              Auto-filled from the conversation
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isLive
                  ? "animate-pulse bg-listening"
                  : "bg-ink-500"
              }`}
            />

            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
              {isLive ? "Live" : "Ready"}
            </span>
          </div>
        </div>

        {/* =================================================
            PATIENT SUMMARY
        ================================================= */}

        {demographics.length > 0 && (
          <motion.div
            initial={{
              opacity: 0,
              y: 6,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.4,
            }}
            className="border-t border-white/5 px-5 py-4"
          >
            <div className="flex items-center gap-4">

              {/* Patient icon */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-ink-400"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle
                    cx="12"
                    cy="8"
                    r="3.5"
                  />

                  <path
                    d="M5 20c.8-3.6 3.2-5.5 7-5.5s6.2 1.9 7 5.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-ink-100">
                    {patientName}
                  </h3>

                  <span
                    className="rounded-md border px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em]"
                    style={{
                      borderColor:
                        "rgba(255, 184, 77, 0.3)",
                      backgroundColor:
                        "rgba(255, 184, 77, 0.08)",
                      color:
                        "var(--vital-caution)",
                    }}
                  >
                    Level 2 Triage
                  </span>
                </div>

                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-ink-500">
                  <span>
                    DEMO PATIENT
                  </span>

                  {patientAge && (
                    <span>
                      {patientAge} years
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* ===================================================
          FIXED VITALS
          
          These NEVER scroll away.
      =================================================== */}

      <div className="shrink-0 border-b border-white/10 px-5 py-5">
        <section>
          <div className="mb-3 px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
            Vitals
          </div>

          {vitals.length === 0 ? (
            <p className="px-3 py-2 text-sm text-ink-500">
              Reading vitals…
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
              {vitals.map((field) => {
                const severity =
                  field.severity ?? "normal";

                const color =
                  SEVERITY_COLOR[severity];

                const severityLabel = {
                  normal: "Normal",
                  caution: "Elevated",
                  critical: "Critical",
                }[severity];

                return (
                  <motion.div
                    key={`${field.key}-${field.revealedAt}`}
                    initial={{
                      opacity: 0,
                      y: 8,
                      scale: 0.98,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.5,
                      ease: "easeOut",
                    }}
                    className="relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.025] p-4"
                    role="status"
                    aria-live={field.severity === "critical" ? "assertive" : "polite"}
                  >
                    <div
                      className="absolute left-0 top-0 h-full w-[2px]"
                      style={{
                        backgroundColor: color,
                      }}
                    />

                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-500">
                        {field.label}
                      </span>

                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: color,
                        }}
                      />
                    </div>

                    <div className="mt-3">
                      <span
                        className="font-mono text-xl font-medium tracking-tight"
                        style={{
                          color,
                        }}
                      >
                        {field.value}
                      </span>
                    </div>

                    <div
                      className="mt-2 text-[11px]"
                      style={{
                        color,
                      }}
                    >
                      {severityLabel}
                    </div>

                    {/* brief pulse for critical values when revealed */}
                    {field.severity === "critical" && (
                      <motion.span
                        key={`pulse-${field.key}-${field.revealedAt}`}
                        initial={{ opacity: 0.65, scale: 1 }}
                        animate={{ opacity: [0.65, 0.1, 0.65], scale: [1, 1.06, 1] }}
                        transition={{ duration: 0.9, ease: "easeInOut" }}
                        className="absolute inset-0 rounded-xl"
                        style={{
                          boxShadow: `0 0 18px ${color}55`,
                          border: `1px solid ${color}22`,
                        }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* ===================================================
          AUTO-SCROLLING LOWER CONTENT
          
          Only this section scrolls.
      =================================================== */}

      <div
        ref={lowerContentRef}
        onScroll={handleLowerScroll}
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-5"
      >
        <div className="space-y-6">

          {/* =================================================
              DEMOGRAPHICS
          ================================================= */}

          <Section
            title="Demographics"
            fields={demographics}
            emptyLabel="No details captured yet"
          />

          {/* =================================================
              ACTION ITEMS
          ================================================= */}

          <section>
            <div className="mb-2 px-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
              Action Items
            </div>

            {actions.length === 0 ? (
              <p className="px-3 py-2 text-sm text-ink-500">
                No actions yet
              </p>
            ) : (
              <div className="space-y-2">
                {actions.map((field, idx) => (
                  <div key={`${field.key}-${field.revealedAt}`} className="relative">
                    <div className="absolute left-3 top-3 font-mono text-[11px] text-ink-500">{(idx + 1).toString().padStart(2, '0')}</div>
                    <div className="pl-8">
                      <ActionField
                        field={field}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </div>
    </section>
  );
}