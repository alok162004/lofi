"use client";

import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface CurrencyInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  /** Controlled value (number) */
  value: number | string;
  /** Currency symbol — defaults to ₹ */
  symbol?: string;
  /** Called with the raw numeric value on change */
  onChange: (value: number) => void;
  /** Allow negative values (e.g., for deductions) */
  allowNegative?: boolean;
  className?: string;
  inputClassName?: string;
}

/**
 * CurrencyInputField — a controlled numeric input with a leading
 * currency symbol (default ₹). Handles empty input and locale
 * formatting gracefully.
 */
const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  (
    {
      value,
      symbol = "₹",
      onChange,
      allowNegative = false,
      className,
      inputClassName,
      disabled,
      placeholder = "0",
      ...rest
    },
    ref
  ) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^0-9.-]/g, "");
      const parsed = parseFloat(raw);
      if (isNaN(parsed)) {
        onChange(0);
        return;
      }
      if (!allowNegative && parsed < 0) {
        onChange(0);
        return;
      }
      onChange(parsed);
    };

    return (
      <div className={cn("relative flex items-center", className)}>
        {/* Currency symbol */}
        <span
          className={cn(
            "absolute left-3 text-sm font-semibold select-none pointer-events-none z-10",
            disabled ? "text-zinc-300" : "text-zinc-500"
          )}
        >
          {symbol}
        </span>

        {/* Input */}
        <input
          ref={ref}
          type="number"
          step="any"
          min={allowNegative ? undefined : 0}
          value={value === "" ? "" : value}
          onChange={handleChange}
          disabled={disabled}
          placeholder={placeholder}
          className={cn(
            `w-full pl-7 pr-3 py-2 text-sm font-semibold rounded-xl border transition-all
             focus:outline-none focus:ring-1 focus:ring-zinc-950 focus:border-zinc-950
             disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed
             text-[#0B0A16] border-zinc-200 bg-white`,
            inputClassName
          )}
          {...rest}
        />
      </div>
    );
  }
);

CurrencyInput.displayName = "CurrencyInput";
export default CurrencyInput;
