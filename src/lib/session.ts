/** Demo sign-in flag. It only steers the screens and protects nothing: replace with Supabase Auth. */
const KEY = "cq-signed-in";

function signIn(email: string) {
  try { localStorage.setItem(KEY, email); } catch {}
}
export function signOut() {
  try { localStorage.removeItem(KEY); } catch {}
}
export function isSignedIn() {
  try { return !!localStorage.getItem(KEY); } catch { return true; } // storage blocked: don't loop on /login
}
type Account = { name: string; email: string; password: string };
const ACCOUNTS = "cq-accounts";

function accounts(): Account[] {
  try { return JSON.parse(localStorage.getItem(ACCOUNTS) ?? "[]"); } catch { return []; }
}

/** So the password is not kept as typed. Not real security: anyone with this browser can read and change the accounts. */
async function digest(text: string) {
  // crypto.subtle is missing on plain http, such as a phone opening the computer's IP address
  if (!globalThis.crypto?.subtle) return `f${[...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261)}`;
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

const sameEmail = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Creates an account and signs in. Returns why it could not, or nothing. */
export async function signUp(name: string, email: string, password: string) {
  const list = accounts();
  if (list.some((a) => sameEmail(a.email, email))) return "This email already has an account. Sign in instead.";
  try {
    localStorage.setItem(ACCOUNTS, JSON.stringify([...list, { name, email, password: await digest(password) }]));
  } catch {
    return "This browser is blocking storage, so the account cannot be saved.";
  }
  signIn(email);
}

/** Signs in to an account made here. Returns why it could not, or nothing. */
export async function logIn(email: string, password: string) {
  const account = accounts().find((a) => sameEmail(a.email, email));
  if (!account) return "No account with this email. Create one first.";
  if (account.password !== (await digest(password))) return "Wrong password.";
  signIn(account.email);
}

/** Looks around without an account. */
export function guestLogin() {
  signIn("guest");
}

/** The signed-in person's first name. */
export function userName() {
  let email = "";
  try { email = localStorage.getItem(KEY) ?? ""; } catch {}
  if (email === "guest") return "Guest";
  return accounts().find((a) => sameEmail(a.email, email))?.name.split(" ")[0] ?? "";
}
