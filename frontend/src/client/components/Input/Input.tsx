"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import styles from "./Input.module.css";

type InputSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  size?: InputSize;
  error?: string;
  helper?: string;
  suffix?: ReactNode;
  onMaxClick?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      size = "md",
      error,
      helper,
      suffix,
      onMaxClick,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const hasAddon = Boolean(suffix || onMaxClick);

    return (
      <div className={styles["input-wrapper"]}>
        {label && (
          <label htmlFor={inputId} className={styles.input__label}>
            {label}
          </label>
        )}
        <div className={styles.input__container}>
          <input
            ref={ref}
            id={inputId}
            className={cn(
              styles.input,
              styles[`input--${size}`],
              error && styles["input--error"],
              disabled && styles["input--disabled"],
              hasAddon && styles["input--with-suffix"],
              className
            )}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : undefined}
            {...props}
          />
          {onMaxClick && (
            <button
              type="button"
              className={styles["input__max-button"]}
              onClick={onMaxClick}
              tabIndex={-1}
            >
              MAX
            </button>
          )}
          {suffix && !onMaxClick && (
            <span className={styles.input__suffix}>{suffix}</span>
          )}
        </div>
        {error && (
          <span id={`${inputId}-error`} className={styles.input__error}>
            {error}
          </span>
        )}
        {helper && !error && (
          <span className={styles.input__helper}>{helper}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
