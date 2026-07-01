interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="mb-4">
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-sm font-medium text-slate-900 dark:text-slate-100"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full rounded-input border border-border-light bg-white px-4 py-2.5 text-slate-900 outline-none ring-primary-500 focus:ring-2 dark:border-border-dark dark:bg-surface-dark dark:text-slate-100 ${error ? 'border-error' : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-error">{error}</p>}
    </div>
  );
}
