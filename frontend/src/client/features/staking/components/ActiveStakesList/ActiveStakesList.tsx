"use client";

import { useUserStakes, useUnstake, useEmergencyWithdraw } from "../../hooks/useStaking";
import { usePendingRewards, useClaimRewards } from "@/client/features/rewards/hooks/useRewards";
import { Button } from "@/client/components/Button";
import { Skeleton } from "@/client/components/Skeleton";
import { formatTokenAmount } from "@/shared/lib/format";
import { cn } from "@/shared/lib/cn";
import { POOL_NAMES } from "@/shared/constants/contracts";
import styles from "./ActiveStakesList.module.css";

const EmptyIcon = () => (
  <svg
    className={styles["stakes-list__empty-icon"]}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
    />
  </svg>
);

interface StakeCardProps {
  index: number;
  amount: bigint;
  poolId: bigint;
  lastUpdate: bigint;
}

function StakeCard({ index, amount, poolId, lastUpdate }: StakeCardProps) {
  const { pendingRewards, isLoading: isLoadingRewards } = usePendingRewards(index);
  const { unstake, isLoading: isUnstaking } = useUnstake();
  const { claimRewards, isLoading: isClaiming } = useClaimRewards();
  const { emergencyWithdraw, isLoading: isEmergencyWithdrawing } = useEmergencyWithdraw();

  const isLinear = Number(poolId) === 0;
  const stakeDate = new Date(Number(lastUpdate) * 1000).toLocaleDateString();

  const handleUnstake = () => {
    unstake(BigInt(index));
  };

  const handleClaim = () => {
    claimRewards(BigInt(index));
  };

  const handleEmergency = () => {
    if (
      confirm(
        "Emergency withdraw will forfeit all pending rewards. Are you sure?"
      )
    ) {
      emergencyWithdraw(BigInt(index));
    }
  };

  return (
    <div className={styles["stake-card"]}>
      <div className={styles["stake-card__header"]}>
        <span
          className={cn(
            styles["stake-card__pool"],
            isLinear
              ? styles["stake-card__pool--linear"]
              : styles["stake-card__pool--compound"]
          )}
        >
          {POOL_NAMES[Number(poolId)]} Pool
        </span>
        <span className={styles["stake-card__date"]}>Staked {stakeDate}</span>
      </div>

      <div className={styles["stake-card__body"]}>
        <div className={styles["stake-card__stat"]}>
          <span className={styles["stake-card__stat-label"]}>Staked</span>
          <span className={styles["stake-card__stat-value"]}>
            {formatTokenAmount(amount)} STK
          </span>
        </div>
        <div className={styles["stake-card__stat"]}>
          <span className={styles["stake-card__stat-label"]}>
            Pending Rewards
          </span>
          {isLoadingRewards ? (
            <Skeleton width={80} height={20} />
          ) : (
            <span
              className={cn(
                styles["stake-card__stat-value"],
                styles["stake-card__stat-value--highlight"]
              )}
            >
              {pendingRewards ? formatTokenAmount(pendingRewards) : "0"} RWD
            </span>
          )}
        </div>
      </div>

      <div className={styles["stake-card__actions"]}>
        <Button
          variant="primary"
          size="sm"
          onClick={handleClaim}
          isLoading={isClaiming}
          disabled={!pendingRewards || pendingRewards === 0n}
        >
          Claim
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleUnstake}
          isLoading={isUnstaking}
        >
          Unstake
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleEmergency}
          isLoading={isEmergencyWithdrawing}
        >
          Emergency
        </Button>
      </div>
    </div>
  );
}

export function ActiveStakesList() {
  const { stakes, isLoading } = useUserStakes();

  if (isLoading) {
    return (
      <div className={styles["stakes-list"]}>
        {[1, 2].map((i) => (
          <Skeleton key={i} variant="card" height={180} />
        ))}
      </div>
    );
  }

  if (stakes.length === 0) {
    return (
      <div className={styles["stakes-list__empty"]}>
        <EmptyIcon />
        <p>No active stakes</p>
        <p className="text-sm mt-1">
          Stake your tokens to start earning rewards
        </p>
      </div>
    );
  }

  return (
    <div className={styles["stakes-list"]}>
      {stakes.map((stake) => (
        <StakeCard
          key={stake.index}
          index={stake.index}
          amount={stake.amount}
          poolId={stake.poolId}
          lastUpdate={stake.lastUpdate}
        />
      ))}
    </div>
  );
}
