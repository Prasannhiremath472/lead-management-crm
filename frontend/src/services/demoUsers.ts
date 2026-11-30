/**
 * Accounts offered by the "1-click" demo buttons and the role switcher on the login screens.
 * They are real accounts on the server (created by `npm run db:seed` in /backend); only e-mails
 * live here. Passwords come from the environment (VITE_DEMO_PASSWORD / VITE_DEMO_STUDENT_PASSWORD)
 * and are expected to be unset in production builds, which disables the shortcuts.
 */
export type DemoRoleKey = 'admin' | 'counsellor' | 'accounts' | 'faculty' | 'placement' | 'student';

export const DEMO_ACCOUNTS: Record<DemoRoleKey, { email: string; isStudent: boolean }> = {
  admin: { email: 'director@infinitytechnohub.com', isStudent: false },
  counsellor: { email: 'priya.counsellor@infinitytechnohub.com', isStudent: false },
  accounts: { email: 'accounts@infinitytechnohub.com', isStudent: false },
  faculty: { email: 'sameer.faculty@infinitytechnohub.com', isStudent: false },
  placement: { email: 'placements@infinitytechnohub.com', isStudent: false },
  student: { email: 'rohan.mehta@student.infinitytechnohub.com', isStudent: true },
};

export const demoPasswordFor = (key: DemoRoleKey): string | undefined =>
  DEMO_ACCOUNTS[key].isStudent
    ? import.meta.env.VITE_DEMO_STUDENT_PASSWORD
    : import.meta.env.VITE_DEMO_PASSWORD;
