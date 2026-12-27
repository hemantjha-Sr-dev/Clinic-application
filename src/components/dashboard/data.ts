// Sample data only. Replace with Supabase reads.
export const doctors = [
  { id: "mehta", name: "Dr. Mehta", room: "Room 1", serving: 9, done: 8, total: 16, avgWait: 14,
    next: [
      { token: 10, name: "Asha Verma", note: "Follow-up" },
      { token: 11, name: "Ravi Kumar", note: "Fever" },
      { token: 12, name: "Neha Singh", note: "New patient" },
    ] },
  { id: "iyer", name: "Dr. Iyer", room: "Room 2", serving: 11, done: 10, total: 15, avgWait: 11,
    next: [
      { token: 12, name: "Imran Ali", note: "Check-up" },
      { token: 13, name: "Priya Nair", note: "Vaccination" },
      { token: 14, name: "Sunil Das", note: "Follow-up" },
    ] },
  { id: "khan", name: "Dr. Khan", room: "Room 3", serving: 6, done: 5, total: 11, avgWait: 18,
    next: [
      { token: 7, name: "Meera Joshi", note: "Skin rash" },
      { token: 8, name: "Karan Shah", note: "New patient" },
      { token: 9, name: "Divya Rao", note: "Follow-up" },
    ] },
];

export const totals = { waiting: 14, done: 23, avgWait: 14 };

export const statuses = [
  { label: "Waiting", count: 14, color: "var(--chart-1)" },
  { label: "Done", count: 23, color: "var(--chart-2)" },
  { label: "Skipped", count: 3, color: "var(--chart-3)" },
  { label: "Emergency", count: 2, color: "var(--chart-4)" },
];

export const hourly = [
  { hour: "9am", patients: 3 }, { hour: "10am", patients: 5 }, { hour: "11am", patients: 4 },
  { hour: "12pm", patients: 2 }, { hour: "1pm", patients: 1 }, { hour: "2pm", patients: 3 },
  { hour: "3pm", patients: 3 }, { hour: "4pm", patients: 2 },
];

// Week of 21–27 December 2026; the last entry is today.
export const weekly = [
  { day: "Mon", patients: 38 }, { day: "Tue", patients: 45 }, { day: "Wed", patients: 33 },
  { day: "Thu", patients: 51 }, { day: "Fri", patients: 40 }, { day: "Sat", patients: 29 },
  { day: "Sun", patients: 42 },
];
