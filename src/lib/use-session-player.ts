"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  FieldEvent,
  RiyaStatus,
  SESSION_DURATION_MS,
  SESSION_SCRIPT,
  TranscriptEvent,
} from "./session-script";

export type CaseSheetState = Record<
  string,
  Record<string, FieldEvent & { revealedAt: number }>
>;

export function useSessionPlayer() {
  const [status, setStatus] = useState<RiyaStatus>("idle");
  const [transcript, setTranscript] = useState<TranscriptEvent[]>([]);
  const [caseSheet, setCaseSheet] = useState<CaseSheetState>({
    vitals: {},
    demographics: {},
    actions: {},
  });

  const [runId, setRunId] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const replay = useCallback(() => {
    clearTimers();

    setTranscript([]);

    setCaseSheet({
      vitals: {},
      demographics: {},
      actions: {},
    });

    setStatus("idle");

    setHasStarted(true);
    setRunId((id) => id + 1);
  }, [clearTimers]);

  useEffect(() => {
    // Don't start the demo automatically.
    if (!hasStarted) {
      return;
    }

    SESSION_SCRIPT.forEach((event) => {
      const handle = setTimeout(() => {
        if (event.kind === "status") {
          setStatus(event.status);
        } else if (event.kind === "transcript") {
          setTranscript((prev) => [...prev, event]);
        } else if (event.kind === "field") {
          setCaseSheet((prev) => ({
            ...prev,
            [event.section]: {
              ...prev[event.section],
              [event.key]: {
                ...event,
                revealedAt: Date.now(),
              },
            },
          }));
        }
      }, event.t);

      timers.current.push(handle);
    });

    return clearTimers;
  }, [runId, hasStarted, clearTimers]);

  return {
    status,
    transcript,
    caseSheet,
    replay,
    hasStarted,
    runId,
  };
}