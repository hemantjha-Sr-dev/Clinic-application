/** Shapes the screens receive from the server. */
export type Entry = {
  id: string; token: number; name: string; note: string;
  status: "waiting" | "serving" | "done" | "skipped"; emergency: boolean;
};

export type Doctor = {
  id: string; name: string; room: string;
  /** All of today's tokens. */
  entries: Entry[];
  /** Waiting patients: emergencies first, then by token number. */
  waiting: Entry[];
  current?: Entry; serving?: number; done: number; skipped: number;
  /** Minutes from taking a token to being called, today. */
  avgWait: number;
};

export type Appointment = {
  id: string; name: string; phone: string; age: number | null; doctorId: string; date: string; time: string;
  status: "pending" | "confirmed" | "arrived" | "cancelled"; token?: number;
};

export type PatientRecord = {
  id: string; name: string; phone: string; age: number | null; doctor: string;
  /** Date of the last token, empty before the first visit. */
  lastVisit: string;
};

export type ClinicData = {
  today: string; now: string;
  user: { name: string; email: string };
  clinic: { slug: string; name: string; phone: string; opens: string; closes: string; minutesPerPatient: number; tvLanguage: "en" | "hi" };
  doctors: Doctor[];
  /** From today to six days ahead. */
  appointments: Appointment[];
  patients: PatientRecord[];
  hourly: { hour: number; patients: number }[];
};
