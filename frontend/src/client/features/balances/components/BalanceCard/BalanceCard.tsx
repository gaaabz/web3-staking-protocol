"use client";

import { formatTokenAmount } from "@/shared/lib/format";
import { cn } from "@/shared/lib/cn";
import styles from "./BalanceCard.module.css";

interface BalanceCardProps {
  title: string;
  balance: bigint | undefined;
  symbol: string;
  type: "stake" | "reward";
  isLoading?: boolean;
}

export function BalanceCard({
  title,
  balance,
  symbol,
  type,
  isLoading,
}: BalanceCardProps) {
  return (
    <div className={styles["balance-card"]}>
      <div className={styles["balance-card__header"]}>
        <span className={styles["balance-card__title"]}>{title}</span>
        <div
          className={cn(
            styles["balance-card__icon"],
            styles[`balance-card__icon--${type}`]
          )}
        >
          {symbol[0]}
        </div>
      </div>
      <div className="flex items-baseline">
        {isLoading ? (
          <div className={styles["balance-card__value--loading"]} />
        ) : (
          <>
            <span className={styles["balance-card__value"]}>
              {balance !== undefined ? formatTokenAmount(balance) : "0"}
            </span>
            <span className={styles["balance-card__symbol"]}>{symbol}</span>
          </>
        )}
      </div>
    </div>
  );
}
