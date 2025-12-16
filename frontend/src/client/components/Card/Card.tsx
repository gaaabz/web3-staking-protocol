"use client";

import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import styles from "./Card.module.css";

type CardVariant = "default" | "elevated" | "glass" | "glow" | "gradient-border";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  isInteractive?: boolean;
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
}

export interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "compact" | "default" | "spacious";
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", isInteractive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        styles.card,
        styles[`card--${variant}`],
        isInteractive && styles["card--interactive"],
        className
      )}
      {...props}
    />
  )
);

Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, title, subtitle, action, children, ...props }, ref) => (
    <div ref={ref} className={cn(styles.card__header, className)} {...props}>
      {children || (
        <>
          <div>
            {title && <h3 className={styles.card__title}>{title}</h3>}
            {subtitle && <p className={styles.card__subtitle}>{subtitle}</p>}
          </div>
          {action && <div className={styles.card__action}>{action}</div>}
        </>
      )}
    </div>
  )
);

CardHeader.displayName = "CardHeader";

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, padding = "default", ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        styles.card__body,
        padding !== "default" && styles[`card__body--${padding}`],
        className
      )}
      {...props}
    />
  )
);

CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(styles.card__footer, className)} {...props} />
  )
);

CardFooter.displayName = "CardFooter";
