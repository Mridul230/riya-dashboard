export type RiyaStatus = "idle" | "listening" | "processing" | "alerting";

export type Speaker = "clinician" | "patient" | "riya";

export type TranscriptEvent = {
  kind: "transcript";
  t: number; // ms from session start
  id: string;
  speaker: Speaker;
  text: string;
};

export type StatusEvent = {
  kind: "status";
  t: number;
  status: RiyaStatus;
};

export type VitalSeverity = "normal" | "caution" | "critical";

export type FieldEvent = {
  kind: "field";
  t: number;
  section: "vitals" | "demographics" | "actions";
  key: string;
  label: string;
  value: string;
  severity?: VitalSeverity;
};

export type SessionEvent = TranscriptEvent | StatusEvent | FieldEvent;

// A single scripted ER intake, ~34s, looping. Every value here is fabricated
// mock data for demo purposes only — this is a UI simulation, not a medical tool.
export const SESSION_SCRIPT: SessionEvent[] = [
  { kind: "status", t: 0, status: "listening" },
  { kind: "transcript", t: 400, id: "t1", speaker: "clinician", text: "Alright, let's get you settled. Can you tell me your name and age?" },
  { kind: "transcript", t: 2600, id: "t2", speaker: "patient", text: "Rosa Alvarez. I'm 58." },
  { kind: "status", t: 3200, status: "processing" },
  { kind: "field", t: 3600, section: "demographics", key: "name", label: "Patient", value: "Rosa Alvarez" },
  { kind: "field", t: 4000, section: "demographics", key: "age", label: "Age", value: "58" },
  { kind: "status", t: 4400, status: "listening" },
  { kind: "transcript", t: 4600, id: "t3", speaker: "clinician", text: "What brings you in today?" },
  { kind: "transcript", t: 6600, id: "t4", speaker: "patient", text: "Sharp pain in my chest since about an hour ago. It's getting worse." },
  { kind: "status", t: 7400, status: "processing" },
  { kind: "field", t: 7800, section: "demographics", key: "chief_complaint", label: "Chief Complaint", value: "Chest pain, onset ~1hr, worsening" },
  { kind: "status", t: 8500, status: "listening" },
  { kind: "transcript", t: 8800, id: "t5", speaker: "clinician", text: "Okay Rosa, I'm reading your vitals now — try to stay relaxed for me." },
  { kind: "status", t: 10200, status: "processing" },
  { kind: "field", t: 10600, section: "vitals", key: "hr", label: "Heart Rate", value: "128 bpm", severity: "critical" },
  { kind: "field", t: 11100, section: "vitals", key: "bp", label: "Blood Pressure", value: "158 / 96", severity: "caution" },
  { kind: "field", t: 11600, section: "vitals", key: "spo2", label: "SpO₂", value: "94%", severity: "caution" },
  { kind: "field", t: 12100, section: "vitals", key: "temp", label: "Temp", value: "37.1°C", severity: "normal" },
  { kind: "status", t: 12600, status: "alerting" },
  { kind: "transcript", t: 12900, id: "t6", speaker: "riya", text: "Elevated heart rate and low SpO₂ detected — flagging for cardiac workup." },
  { kind: "field", t: 13400, section: "actions", key: "ecg", label: "Order 12-lead ECG", value: "Pending — stat" },
  { kind: "status", t: 15200, status: "listening" },
  { kind: "transcript", t: 15500, id: "t7", speaker: "clinician", text: "Any history of heart problems? Are you on any medications?" },
  { kind: "transcript", t: 18200, id: "t8", speaker: "patient", text: "High blood pressure, I take losartan. No heart problems before this." },
  { kind: "status", t: 19000, status: "processing" },
  { kind: "field", t: 19400, section: "demographics", key: "history", label: "History", value: "Hypertension" },
  { kind: "field", t: 19900, section: "demographics", key: "meds", label: "Medications", value: "Losartan 50mg" },
  { kind: "status", t: 20500, status: "listening" },
  { kind: "transcript", t: 20800, id: "t9", speaker: "clinician", text: "Good. We're getting the ECG team in now — you're in the right place." },
  { kind: "status", t: 23200, status: "processing" },
  { kind: "field", t: 23600, section: "actions", key: "cardio", label: "Notify Cardiology", value: "Sent" },
  { kind: "field", t: 24100, section: "actions", key: "iv", label: "IV Access", value: "In progress" },
  { kind: "status", t: 25000, status: "listening" },
  { kind: "transcript", t: 25300, id: "t10", speaker: "riya", text: "Case sheet synced. Ready for handoff whenever you are." },
  { kind: "status", t: 28000, status: "idle" },
];

export const SESSION_DURATION_MS = 30000;
