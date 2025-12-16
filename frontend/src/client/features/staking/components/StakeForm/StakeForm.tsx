"use client";

import { useState, useEffect } from "react";
import { parseEther, formatEther } from "viem";
import { useStakeTokenBalance } from "@/client/features/balances";
import {
  useAllowance,
  useApprove,
  useStake,
  usePoolAPY,
} from "../../hooks/useStaking";
import { Button } from "@/client/components/Button";
import { Input } from "@/client/components/Input";
import { formatTokenAmount, formatAPY } from "@/shared/lib/format";
import { cn } from "@/shared/lib/cn";
import { POOL_IDS, POOL_NAMES, POOL_DESCRIPTIONS } from "@/shared/constants/contracts";
import styles from "./StakeForm.module.css";

export function StakeForm() {
  const [amount, setAmount] = useState("");
  const [selectedPool, setSelectedPool] = useState<0 | 1>(0);

  const { balance, isLoading: isBalanceLoading } = useStakeTokenBalance();
  const { allowance, refetch: refetchAllowance } = useAllowance();
  const { approve, isLoading: isApproving, isSuccess: isApproveSuccess, reset: resetApprove } = useApprove();
  const { stake, isLoading: isStaking, isSuccess: isStakeSuccess, error: stakeError, reset: resetStake } = useStake();
  const { apy: linearAPY } = usePoolAPY(0);
  const { apy: compoundAPY } = usePoolAPY(1);

  const parsedAmount = amount ? parseEther(amount) : 0n;
  const needsApproval = allowance !== undefined && parsedAmount > allowance;
  const hasInsufficientBalance = balance !== undefined && parsedAmount > balance;

  useEffect(() => {
    if (isApproveSuccess) {
      refetchAllowance();
      resetApprove();
    }
  }, [isApproveSuccess, refetchAllowance, resetApprove]);

  useEffect(() => {
    if (isStakeSuccess) {
      setAmount("");
      resetStake();
    }
  }, [isStakeSuccess, resetStake]);

  const handleMaxClick = () => {
    if (balance) {
      setAmount(formatEther(balance));
    }
  };

  const handleSubmit = () => {
    if (parsedAmount === 0n) return;

    if (needsApproval) {
      approve(parsedAmount);
    } else {
      stake(parsedAmount, BigInt(selectedPool));
    }
  };

  const getButtonText = () => {
    if (isApproving) return "Approving...";
    if (isStaking) return "Staking...";
    if (parsedAmount === 0n) return "Enter Amount";
    if (hasInsufficientBalance) return "Insufficient Balance";
    if (needsApproval) return "Approve STK";
    return "Stake";
  };

  const isButtonDisabled =
    isApproving ||
    isStaking ||
    parsedAmount === 0n ||
    hasInsufficientBalance ||
    isBalanceLoading;

  return (
    <div className={styles["stake-form"]}>
      <div className={styles["stake-form__input-group"]}>
        <Input
          label="Amount to Stake"
          type="number"
          placeholder="0.0"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          suffix="STK"
          error={hasInsufficientBalance ? "Insufficient balance" : undefined}
        />
        <div className={styles["stake-form__balance"]}>
          <span>
            Balance: {balance ? formatTokenAmount(balance) : "0"} STK
          </span>
          <button
            type="button"
            className={styles["stake-form__max-btn"]}
            onClick={handleMaxClick}
          >
            MAX
          </button>
        </div>
      </div>

      <div className={styles["stake-form__pool-selector"]}>
        <span className={styles["stake-form__pool-label"]}>Select Pool</span>
        <div className={styles["stake-form__pool-options"]}>
          <button
            type="button"
            className={cn(
              styles["stake-form__pool-option"],
              selectedPool === 0 && styles["stake-form__pool-option--selected"]
            )}
            onClick={() => setSelectedPool(0)}
          >
            <div className={styles["stake-form__pool-name"]}>
              {POOL_NAMES[0]}
            </div>
            <div className={styles["stake-form__pool-apy"]}>
              {linearAPY ? formatAPY(Number(linearAPY)) : "---"} APY
            </div>
            <div className={styles["stake-form__pool-desc"]}>
              {POOL_DESCRIPTIONS[0]}
            </div>
          </button>

          <button
            type="button"
            className={cn(
              styles["stake-form__pool-option"],
              selectedPool === 1 && styles["stake-form__pool-option--selected"]
            )}
            onClick={() => setSelectedPool(1)}
          >
            <div className={styles["stake-form__pool-name"]}>
              {POOL_NAMES[1]}
            </div>
            <div className={styles["stake-form__pool-apy"]}>
              {compoundAPY ? formatAPY(Number(compoundAPY)) : "---"} APY
            </div>
            <div className={styles["stake-form__pool-desc"]}>
              {POOL_DESCRIPTIONS[1]}
            </div>
            <span className={styles["stake-form__pool-badge"]}>
              1.5x Multiplier
            </span>
          </button>
        </div>
      </div>

      <div className={styles["stake-form__actions"]}>
        {stakeError && (
          <div className={styles["stake-form__error"]}>
            {stakeError.message.includes("user rejected")
              ? "Transaction cancelled"
              : "Transaction failed. Please try again."}
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          isFullWidth
          isLoading={isApproving || isStaking}
          disabled={isButtonDisabled}
          onClick={handleSubmit}
        >
          {getButtonText()}
        </Button>
      </div>
    </div>
  );
}
