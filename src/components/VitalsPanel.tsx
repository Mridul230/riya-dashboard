"use client";

import { motion } from "framer-motion";
import { CaseSheetState } from "@/lib/use-session-player";

export function VitalsPanel({
  caseSheet,
  status,
}: {
  caseSheet: CaseSheetState;
  status: string;
}) {
  const vitals = Object.values(caseSheet.vitals ?? {});

  const SEVERITY_COLOR: Record<string, string> = {
    normal: "var(--vital-normal)",
    caution: "var(--vital-caution)",
    critical: "var(--vital-critical)",
  };

  const primary = vitals[0];

  return (
    <aside className="flex min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-4">
      <div className="panel-header">
        <div>
          <h3 className="text-sm font-semibold text-ink-100">Vitals — live</h3>
          <p className="mt-1 text-xs text-ink-500">Real-time physiological monitoring</p>
        </div>
        <div className="font-mono text-xs text-ink-500">{status === "idle" ? "Ready" : "Live"}</div>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {primary ? (
          <motion.div
            layout
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.025] p-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-ink-500">
                  {primary.label}
                </div>
                <div className="mt-2 text-2xl font-semibold" style={{ color: SEVERITY_COLOR[primary.severity ?? 'normal'] }}>
                  {primary.value}
                </div>
              </div>

              <div className="ml-2 flex flex-col items-end">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[primary.severity ?? 'normal'] }} />
                <div className="mt-2 text-xs" style={{ color: SEVERITY_COLOR[primary.severity ?? 'normal'] }}>
                  {primary.severity === 'critical' ? 'CRITICAL' : primary.severity === 'caution' ? 'ELEVATED' : 'NORMAL'}
                </div>
              </div>
            </div>

            {/* subtle pulse for critical */}
            {primary.severity === 'critical' && (
              <motion.span
                initial={{ opacity: 0.6, scale: 1 }}
                animate={{ opacity: [0.6, 0.1, 0.6], scale: [1, 1.04, 1] }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-lg"
                style={{ boxShadow: `0 0 18px ${SEVERITY_COLOR[primary.severity ?? 'critical']}55`, border: `1px solid ${SEVERITY_COLOR[primary.severity ?? 'critical']}22` }}
              />
            )}
          </motion.div>
        ) : (
          <div className="rounded-lg border border-white/10 bg-white/[0.015] p-4">
            <p className="text-sm text-ink-500">Reading vitals…</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {vitals.slice(1).map((v) => (
            <motion.div key={`${v.key}-${v.revealedAt}`} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="overflow-hidden rounded-lg border border-white/8 bg-white/[0.015] p-3">
              <div className="flex items-center justify-between">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-500">{v.label}</div>
                <div className="h-2 w-2 rounded-full" style={{ backgroundColor: SEVERITY_COLOR[v.severity ?? 'normal'] }} />
              </div>

              <div className="mt-2 flex items-baseline justify-between">
                <div className="font-mono text-lg font-medium" style={{ color: SEVERITY_COLOR[v.severity ?? 'normal'] }}>{v.value}</div>
                <div className="text-xs" style={{ color: SEVERITY_COLOR[v.severity ?? 'normal'] }}>{v.severity === 'critical' ? 'Critical' : v.severity === 'caution' ? 'Elevated' : 'Normal'}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </aside>
  );
}
