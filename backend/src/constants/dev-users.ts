import type { UserRole } from '@prisma/client';

export const DEV_TEST_PASSWORD = 'Test1234!';

export interface DevAccount {
  email: string;
  password: string;
  supabaseUserId: string;
  name: string;
  role: UserRole;
  apartmentNumber: string;
}

export const DEV_ACCOUNTS: DevAccount[] = [
  {
    email: 'admin@communex.test',
    password: DEV_TEST_PASSWORD,
    supabaseUserId: 'dev-00000000-0000-0000-0000-000000000001',
    name: 'Admin User',
    role: 'SUPER_ADMIN',
    apartmentNumber: 'A-101',
  },
  {
    email: 'user@communex.test',
    password: DEV_TEST_PASSWORD,
    supabaseUserId: 'dev-00000000-0000-0000-0000-000000000002',
    name: 'Demo Resident',
    role: 'USER',
    apartmentNumber: 'B-204',
  },
  {
    email: 'new@communex.test',
    password: DEV_TEST_PASSWORD,
    supabaseUserId: 'dev-00000000-0000-0000-0000-000000000003',
    name: 'New Member',
    role: 'USER',
    apartmentNumber: '',
  },
];

export function findDevAccount(email: string, password: string): DevAccount | undefined {
  const normalized = email.trim().toLowerCase();
  return DEV_ACCOUNTS.find(
    (account) =>
      account.email.toLowerCase() === normalized && account.password === password,
  );
}
