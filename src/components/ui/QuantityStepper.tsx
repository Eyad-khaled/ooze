"use client";

import styles from "./QuantityStepper.module.css";

type QuantityStepperProps = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: "sm" | "lg";
};

export const QuantityStepper = ({ value, onChange, min = 1, max = 20, label, size = "sm" }: QuantityStepperProps) => (
  <div className={styles.stepper} data-size={size} role="group" aria-label={label}>
    <button
      type="button"
      onClick={() => onChange(value - 1)}
      disabled={value <= min && min > 0}
      aria-label={value <= 1 && min === 0 ? `Remove ${label}` : `Decrease ${label}`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8h10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </button>
    <output aria-live="polite" className="tabular">
      {value}
    </output>
    <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Increase ${label}`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </button>
  </div>
);
