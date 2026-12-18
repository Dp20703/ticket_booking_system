interface SpinnerProps {
  label?: string;
}

export default function Spinner({ label = "Loading..." }: SpinnerProps) {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-3 py-16 text-slate-500 dark:text-slate-400"
    >
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent dark:border-indigo-400 dark:border-t-transparent" />
      <span>{label}</span>
    </div>
  );
}
