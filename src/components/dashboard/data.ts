// Sample data only. Replace with Supabase reads.
export const doctors = [
  { id: "mehta", name: "Dr. Mehta", room: "Room 1", serving: 9, done: 8, total: 15, skipped: 1, avgWait: 14,
    next: [
      { token: 10, name: "Asha Verma", note: "Follow-up" },
      { token: 11, name: "Ravi Kumar", note: "Fever" },
      { token: 12, name: "Neha Singh", note: "New patient" },
      { token: 13, name: "Suresh Pillai", note: "Cough" },
      { token: 14, name: "Kavita Reddy", note: "Follow-up" },
      { token: 15, name: "Deepak Jain", note: "Check-up" },
      { token: 16, name: "Gopal Yadav", note: "Chest pain", emergency: true },
    ] },
  { id: "iyer", name: "Dr. Iyer", room: "Room 2", serving: 11, done: 10, total: 15, skipped: 1, avgWait: 11,
    next: [
      { token: 12, name: "Imran Ali", note: "Check-up" },
      { token: 13, name: "Priya Nair", note: "Vaccination" },
      { token: 14, name: "Sunil Das", note: "Follow-up" },
      { token: 15, name: "Lata Ghosh", note: "Fever" },
      { token: 16, name: "Rekha Das", note: "Breathing trouble", emergency: true },
    ] },
  { id: "khan", name: "Dr. Khan", room: "Room 3", serving: 6, done: 5, total: 9, skipped: 1, avgWait: 18,
    next: [
      { token: 7, name: "Meera Joshi", note: "Skin rash" },
      { token: 8, name: "Karan Shah", note: "New patient" },
      { token: 9, name: "Divya Rao", note: "Follow-up" },
      { token: 10, name: "Nikhil Bansal", note: "Allergy" },
    ] },
];

export const hourly = [
  { hour: "9 AM", patients: 3 }, { hour: "10 AM", patients: 5 }, { hour: "11 AM", patients: 4 },
  { hour: "12 PM", patients: 2 }, { hour: "1 PM", patients: 1 }, { hour: "2 PM", patients: 3 },
  { hour: "3 PM", patients: 3 }, { hour: "4 PM", patients: 2 },
];

// Week of 21–27 December 2026; the last entry is today.
export const weekly = [
  { day: "Mon", patients: 38 }, { day: "Tue", patients: 45 }, { day: "Wed", patients: 33 },
  { day: "Thu", patients: 51 }, { day: "Fri", patients: 40 }, { day: "Sat", patients: 29 },
  { day: "Sun", patients: 42 },
];
