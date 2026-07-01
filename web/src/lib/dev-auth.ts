export const DEV_TEST_PASSWORD = 'Test1234!';

export const ADMIN_DEMO_ACCOUNT = {
  email: 'admin@communex.test',
  password: DEV_TEST_PASSWORD,
  label: 'Super Admin',
} as const;

export const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    email: ADMIN_DEMO_ACCOUNT.email,
    password: DEV_TEST_PASSWORD,
    description: 'Super admin — opens admin panel',
    redirectTo: '/admin' as const,
  },
  {
    label: 'Resident',
    email: 'user@communex.test',
    password: DEV_TEST_PASSWORD,
    description: 'Regular member in Green Valley Society',
    redirectTo: '/chats' as const,
  },
  {
    label: 'New user',
    email: 'new@communex.test',
    password: DEV_TEST_PASSWORD,
    description: 'Incomplete profile — tests onboarding flow',
    redirectTo: '/complete-profile' as const,
  },
] as const;

export const isDevAuthEnabled = import.meta.env.DEV || import.meta.env.VITE_DEV_AUTH_ENABLED === 'true';
