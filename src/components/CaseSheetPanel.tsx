"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FieldEvent, VitalSeverity } from "@/lib/session-script";
import { CaseSheetState } from "@/lib/use-session-player";

const SEVERITY_COLOR: Record<VitalSeverity, string> = {
  normal: "var(--vital-normal)",
  caution: "var(--vital-caution)",
  critical: "var(--vital-critical)",
};

function Field({ field }: { field: FieldEvent & { revealedAt: number } }) {
  const color = field.severity ? SEVERITY_COLOR[field.severity] : "var(--ink-100)";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, backgroundColor: "rgba(69,214,196,0.18)" }}
      animate={{ opacity: 1, y: 0, backgroundColor: "rgba(69,214,196,0)" }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      className="flex items-center justify-between rounded-lg px-3 py-2.5"
    >
      <span className="text-sm text-ink-500">{field.label}</span>
      <span className="font-mono text-[15px] font-medium" style={{ color }}>
        {field.value}
      </span>
    </motion.div>
  );
}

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
    <div className="rounded-xl border border-hairline bg-surface-1/70 p-4">
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
        {title}
      </p>
      <div className="divide-y divide-hairline/60">
        <AnimatePresence>
          {fields.length === 0 && (
            <p className="py-2.5 text-sm text-ink-700">{emptyLabel}</p>
          )}
          {fields.map((f) => (
            <Field key={f.key} field={f} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function CaseSheetPanel({ caseSheet }: { caseSheet: CaseSheetState }) {
  const vitals = Object.values(caseSheet.vitals ?? {});
  const demographics = Object.values(caseSheet.demographics ?? {});
  const actions = Object.values(caseSheet.actions ?? {});

  return (
    <section className="flex h-full flex-col rounded-2xl border border-hairline bg-surface-0/60">
      <header className="border-b border-hairline px-5 py-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-500">
          Live Case Sheet
        </p>
        <p className="mt-0.5 text-sm text-ink-300">Auto-filled from the conversation</p>
      </header>

      <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-5 py-5">
        <Section title="Vitals" fields={vitals} emptyLabel="Reading vitals…" />
        <Section title="Demographics" fields={demographics} emptyLabel="No details captured yet" />
        <Section title="Action Items" fields={actions} emptyLabel="No actions yet" />
      </div>
    </section>
  );
}
