"use client";

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
  useBlockNumber,
} from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { parseEther } from "viem";
import { sepolia } from "wagmi/chains";
import { StakeTokenABI, StakingPoolABI } from "@/contracts/abis";
import { CONTRACT_ADDRESSES } from "@/shared/constants/contracts";

export function useAllowance() {
  const { address } = useAccount();

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakeToken,
    abi: StakeTokenABI,
    functionName: "allowance",
    args: address
      ? [address, CONTRACT_ADDRESSES.sepolia.stakingPool]
      : undefined,
    chainId: sepolia.id,
    query: {
      enabled: !!address,
    },
  });

  return {
    allowance: result.data as bigint | undefined,
    isLoading: result.isLoading,
    refetch: result.refetch,
  };
}

export function useApprove() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const approve = (amount: bigint) => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakeToken,
      abi: StakeTokenABI,
      functionName: "approve",
      args: [CONTRACT_ADDRESSES.sepolia.stakingPool, amount],
      chainId: sepolia.id,
    });
  };

  return {
    approve,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}

export function useStake() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const stake = (amount: bigint, poolId: bigint) => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakingPool,
      abi: StakingPoolABI,
      functionName: "stake",
      args: [amount, poolId],
      chainId: sepolia.id,
    });
  };

  return {
    stake,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}

export function useUnstake() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const unstake = (stakeIndex: bigint) => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakingPool,
      abi: StakingPoolABI,
      functionName: "unstake",
      args: [stakeIndex],
      chainId: sepolia.id,
    });
  };

  return {
    unstake,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}

export function useEmergencyWithdraw() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const emergencyWithdraw = (stakeIndex: bigint) => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakingPool,
      abi: StakingPoolABI,
      functionName: "emergencyWithdraw",
      args: [stakeIndex],
      chainId: sepolia.id,
    });
  };

  return {
    emergencyWithdraw,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}

export interface StakePosition {
  amount: bigint;
  rewardDebt: bigint;
  lastUpdate: bigint;
  poolId: bigint;
}

export function useUserStakes() {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "getUserStakes",
    args: address ? [address] : undefined,
    chainId: sepolia.id,
    query: {
      enabled: !!address,
    },
  });

  useEffect(() => {
    if (blockNumber) {
      queryClient.invalidateQueries({ queryKey: result.queryKey });
    }
  }, [blockNumber, queryClient, result.queryKey]);

  const activeStakes = useMemo(() => {
    if (!result.data) return [];
    return (result.data as StakePosition[])
      .map((stake, index) => ({ ...stake, index }))
      .filter((stake) => stake.amount > 0n);
  }, [result.data]);

  return {
    stakes: activeStakes,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

export function useTotalStaked() {
  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "totalStaked",
    chainId: sepolia.id,
  });

  return {
    totalStaked: result.data as bigint | undefined,
    isLoading: result.isLoading,
  };
}

export interface PoolConfig {
  multiplier: bigint;
  isCompound: boolean;
  isActive: boolean;
}

export function usePoolConfig(poolId: number) {
  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "getPoolConfig",
    args: [BigInt(poolId)],
    chainId: sepolia.id,
  });

  return {
    config: result.data as PoolConfig | undefined,
    isLoading: result.isLoading,
  };
}

export function usePoolAPY(poolId: number) {
  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "getPoolAPY",
    args: [BigInt(poolId)],
    chainId: sepolia.id,
  });

  return {
    apy: result.data as bigint | undefined,
    isLoading: result.isLoading,
  };
}
