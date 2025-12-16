"use client";

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
  useAccount,
  useBlockNumber,
} from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { sepolia } from "wagmi/chains";
import { StakingPoolABI } from "@/contracts/abis";
import { CONTRACT_ADDRESSES } from "@/shared/constants/contracts";

export function usePendingRewards(stakeIndex: number) {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "pendingRewards",
    args: address ? [address, BigInt(stakeIndex)] : undefined,
    chainId: sepolia.id,
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refresh every 10 seconds
    },
  });

  useEffect(() => {
    if (blockNumber) {
      queryClient.invalidateQueries({ queryKey: result.queryKey });
    }
  }, [blockNumber, queryClient, result.queryKey]);

  return {
    pendingRewards: result.data as bigint | undefined,
    isLoading: result.isLoading,
    refetch: result.refetch,
  };
}

export function useTotalPendingRewards() {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakingPool,
    abi: StakingPoolABI,
    functionName: "totalPendingRewards",
    args: address ? [address] : undefined,
    chainId: sepolia.id,
    query: {
      enabled: !!address,
      refetchInterval: 10000, // Refresh every 10 seconds
    },
  });

  useEffect(() => {
    if (blockNumber) {
      queryClient.invalidateQueries({ queryKey: result.queryKey });
    }
  }, [blockNumber, queryClient, result.queryKey]);

  return {
    totalPendingRewards: result.data as bigint | undefined,
    isLoading: result.isLoading,
    refetch: result.refetch,
  };
}

export function useClaimRewards() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimRewards = (stakeIndex: bigint) => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakingPool,
      abi: StakingPoolABI,
      functionName: "claimRewards",
      args: [stakeIndex],
      chainId: sepolia.id,
    });
  };

  return {
    claimRewards,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}

export function useClaimAllRewards() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claimAllRewards = () => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakingPool,
      abi: StakingPoolABI,
      functionName: "claimAllRewards",
      args: [],
      chainId: sepolia.id,
    });
  };

  return {
    claimAllRewards,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}
