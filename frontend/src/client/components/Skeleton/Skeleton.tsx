"use client";

import { type HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";
import styles from "./Skeleton.module.css";

type SkeletonVariant =
  | "text"
  | "title"
  | "avatar"
  | "button"
  | "card"
  | "input";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  width?: string | number;
  height?: string | number;
  shimmer?: boolean;
}

export function Skeleton({
  className,
  variant,
  width,
  height,
  shimmer = true,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      className={cn(
        styles.skeleton,
        variant && styles[`skeleton--${variant}`],
        shimmer && styles["skeleton--shimmer"],
        className
      )}
      style={{
        width: width,
        height: height,
        ...style,
      }}
      {...props}
    />
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          variant="text"
          width={i === lines - 1 ? "75%" : "100%"}
        />
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="p-4 space-y-4 border border-border rounded-xl">
      <div className="flex items-center gap-3">
        <Skeleton variant="avatar" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="50%" />
          <Skeleton variant="text" width="30%" height={12} />
        </div>
      </div>
      <SkeletonText lines={2} />
      <div className="flex gap-2">
        <Skeleton variant="button" />
        <Skeleton variant="button" />
      </div>
    </div>
  );
}

export function SkeletonBalance() {
  return (
    <div className="space-y-1">
      <Skeleton width={80} height={14} />
      <Skeleton width={120} height={28} />
    </div>
  );
}
