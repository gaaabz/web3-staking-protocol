"use client";

import { useReadContract, useAccount, useBlockNumber } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { sepolia } from "wagmi/chains";
import { StakeTokenABI, RewardTokenABI } from "@/contracts/abis";
import { CONTRACT_ADDRESSES } from "@/shared/constants/contracts";

export function useStakeTokenBalance() {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakeToken,
    abi: StakeTokenABI,
    functionName: "balanceOf",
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

  return {
    balance: result.data as bigint | undefined,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

export function useRewardTokenBalance() {
  const { address } = useAccount();
  const queryClient = useQueryClient();
  const { data: blockNumber } = useBlockNumber({ watch: true });

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.rewardToken,
    abi: RewardTokenABI,
    functionName: "balanceOf",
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

  return {
    balance: result.data as bigint | undefined,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}

export function useHasMintedDemo() {
  const { address } = useAccount();

  const result = useReadContract({
    address: CONTRACT_ADDRESSES.sepolia.stakeToken,
    abi: StakeTokenABI,
    functionName: "hasMintedDemo",
    args: address ? [address] : undefined,
    chainId: sepolia.id,
    query: {
      enabled: !!address,
    },
  });

  return {
    hasMinted: result.data as boolean | undefined,
    isLoading: result.isLoading,
    error: result.error,
    refetch: result.refetch,
  };
}
