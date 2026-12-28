// Sample data only. Replace with Supabase reads.
export const doctors = [
  { id: "mehta", name: "Dr. Mehta", room: "Room 1", serving: 9, done: 8, skipped: 1, avgWait: 14,
    next: [
      { token: 10, name: "Asha Verma", note: "Follow-up" },
      { token: 11, name: "Ravi Kumar", note: "Fever" },
      { token: 12, name: "Neha Singh", note: "New patient" },
      { token: 13, name: "Suresh Pillai", note: "Cough" },
      { token: 14, name: "Kavita Reddy", note: "Follow-up" },
      { token: 15, name: "Deepak Jain", note: "Check-up" },
      { token: 16, name: "Gopal Yadav", note: "Chest pain", emergency: true },
    ] },
  { id: "iyer", name: "Dr. Iyer", room: "Room 2", serving: 11, done: 10, skipped: 1, avgWait: 11,
    next: [
      { token: 12, name: "Imran Ali", note: "Check-up" },
      { token: 13, name: "Priya Nair", note: "Vaccination" },
      { token: 14, name: "Sunil Das", note: "Follow-up" },
      { token: 15, name: "Lata Ghosh", note: "Fever" },
      { token: 16, name: "Rekha Das", note: "Breathing trouble", emergency: true },
    ] },
  { id: "khan", name: "Dr. Khan", room: "Room 3", serving: 6, done: 5, skipped: 1, avgWait: 18,
    next: [
      { token: 7, name: "Meera Joshi", note: "Skin rash" },
      { token: 8, name: "Karan Shah", note: "New patient" },
      { token: 9, name: "Divya Rao", note: "Follow-up" },
      { token: 10, name: "Nikhil Bansal", note: "Allergy" },
    ] },
];

/** hour is on the 24h clock. */
export const hourly = [
  { hour: 9, patients: 3 }, { hour: 10, patients: 5 }, { hour: 11, patients: 4 }, { hour: 12, patients: 2 }, { hour: 13, patients: 1 }, { hour: 14, patients: 3 }, { hour: 15, patients: 3 }, { hour: 16, patients: 2 },
];

export const doctorById = (id: string) => doctors.find((d) => d.id === id);
