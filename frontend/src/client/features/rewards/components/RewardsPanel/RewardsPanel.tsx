"use client";

import { useTotalPendingRewards, useClaimAllRewards } from "../../hooks/useRewards";
import { Button } from "@/client/components/Button";
import { Skeleton } from "@/client/components/Skeleton";
import { formatTokenAmount } from "@/shared/lib/format";
import styles from "./RewardsPanel.module.css";

const GiftIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 12 20 22 4 22 4 12" />
    <rect x="2" y="7" width="20" height="5" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
  </svg>
);

export function RewardsPanel() {
  const { totalPendingRewards, isLoading } = useTotalPendingRewards();
  const { claimAllRewards, isLoading: isClaiming } = useClaimAllRewards();

  const hasRewards = totalPendingRewards && totalPendingRewards > 0n;

  return (
    <div className={styles["rewards-panel"]}>
      <div className={styles["rewards-panel__header"]}>
        <span className={styles["rewards-panel__title"]}>Total Rewards</span>
        <div className={styles["rewards-panel__icon"]}>
          <GiftIcon />
        </div>
      </div>

      {isLoading ? (
        <Skeleton width={120} height={36} className="mb-4" />
      ) : (
        <>
          <div className={styles["rewards-panel__amount"]}>
            {totalPendingRewards
              ? formatTokenAmount(totalPendingRewards)
              : "0"}{" "}
            RWD
          </div>
          <div className={styles["rewards-panel__label"]}>
            Pending across all stakes
          </div>
        </>
      )}

      <Button
        variant="success"
        size="lg"
        isFullWidth
        className={styles["rewards-panel__action"]}
        onClick={() => claimAllRewards()}
        isLoading={isClaiming}
        disabled={!hasRewards || isClaiming}
      >
        {hasRewards ? "Claim All Rewards" : "No Rewards to Claim"}
      </Button>
    </div>
  );
}
