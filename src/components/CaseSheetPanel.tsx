"use client";

import { motion } from "framer-motion";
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

function Field({
  field,
  section,
}: {
  field: FieldEvent & { revealedAt: number };
  section: "vitals" | "demographics" | "actions";
}) {
  const color = field.severity
    ? SEVERITY_COLOR[field.severity]
    : "var(--ink-100)";

  const isCritical = field.severity === "critical";
  const isAction = section === "actions";

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 8,
        backgroundColor: isCritical
          ? "rgba(255, 82, 82, 0.22)"
          : isAction
            ? "rgba(69, 214, 196, 0.12)"
            : "rgba(69, 214, 196, 0.18)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        backgroundColor: isAction
          ? "rgba(69, 214, 196, 0.045)"
          : "rgba(69, 214, 196, 0)",
      }}
      transition={{
        duration: 0.9,
        ease: "easeOut",
      }}
      className={`flex items-center justify-between rounded-lg border px-3 py-2.5 ${
        isAction
          ? "border-white/10 bg-white/[0.02]"
          : "border-transparent"
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        {isAction && (
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full"
            style={{
              backgroundColor:
                field.value.toLowerCase().includes("pending")
                  ? "var(--vital-caution)"
                  : field.value.toLowerCase().includes("stat")
                    ? "var(--vital-critical)"
                    : "var(--vital-normal)",
            }}
          />
        )}

        <span className="truncate text-sm text-ink-100">
          {field.label}
        </span>
      </div>

      <span
        className="ml-4 shrink-0 font-mono text-[13px] font-medium"
        style={{
          color: isAction
            ? field.value.toLowerCase().includes("pending")
              ? "var(--vital-caution)"
              : field.value.toLowerCase().includes("stat")
                ? "var(--vital-critical)"
                : "var(--ink-300)"
            : color,
        }}
      >
        {field.value}
      </span>
    </motion.div>
  );
}

function Section({
  title,
  fields,
  emptyLabel,
  section,
}: {
  title: string;
  fields: (FieldEvent & { revealedAt: number })[];
  emptyLabel: string;
  section: "vitals" | "demographics" | "actions";
}) {
  return (
    <section>
      <div className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-500">
        {title}
      </div>

      <div className="space-y-1">
        {fields.length === 0 && (
          <p className="px-3 py-2 text-sm text-ink-500">
            {emptyLabel}
          </p>
        )}

        {fields.map((f) => (
          <Field
            key={`${f.key}-${f.revealedAt}`}
            field={f}
            section={section}
          />
        ))}
      </div>
    </section>
  );
}

export function CaseSheetPanel({
  caseSheet,
  status,
}: {
  caseSheet: CaseSheetState;
  status: RiyaStatus;
}) {
  const vitals = Object.values(caseSheet.vitals ?? {});
  const demographics = Object.values(caseSheet.demographics ?? {});
  const actions = Object.values(caseSheet.actions ?? {});

  const isLive = status !== "idle";

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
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

      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <Section
          title="Vitals"
          fields={vitals}
          emptyLabel="Reading vitals…"
          section="vitals"
        />

        <Section
          title="Demographics"
          fields={demographics}
          emptyLabel="No details captured yet"
          section="demographics"
        />

        <Section
          title="Action Items"
          fields={actions}
          emptyLabel="No actions yet"
          section="actions"
        />
      </div>
    </section>
  );
}