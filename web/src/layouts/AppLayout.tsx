import { NavLink, Outlet } from 'react-router-dom';

const tabs = [
  { to: '/chats', label: 'Chats' },
  { to: '/groups', label: 'Groups' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/profile', label: 'Profile' },
];

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background-light dark:bg-background-dark">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col pb-20">
        <Outlet />
      </main>
      <nav className="fixed bottom-0 left-0 right-0 border-t border-border-light bg-white dark:border-border-dark dark:bg-surface-dark">
        <div className="mx-auto flex max-w-3xl">
          {tabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex-1 py-3 text-center text-sm font-medium ${
                  isActive
                    ? 'text-primary-600'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
