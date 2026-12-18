interface QuantitySelectorProps {
  value: number;
  min?: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export default function QuantitySelector({
  value,
  min = 1,
  max,
  disabled = false,
  onChange,
}: QuantitySelectorProps) {
  const clamp = (n: number) => Math.min(Math.max(n, min), max);

  const handleInput = (raw: string) => {
    const parsed = parseInt(raw, 10);
    onChange(Number.isNaN(parsed) ? min : clamp(parsed));
  };

  const buttonClass =
    "h-11 w-11 shrink-0 rounded-lg border border-slate-300 text-lg font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
        aria-label="Decrease quantity"
      >
        -
      </button>

      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(e) => handleInput(e.target.value)}
        className="h-11 w-20 rounded-lg border border-slate-300 bg-white text-center text-lg text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        aria-label="Ticket quantity"
      />

      <button
        type="button"
        className={buttonClass}
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
