export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-border-light bg-surface-light p-6 dark:border-border-dark dark:bg-surface-dark ${className}`}
    >
      {children}
    </div>
  );
}
