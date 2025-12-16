"use client";

import {
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { sepolia } from "wagmi/chains";
import { StakeTokenABI } from "@/contracts/abis";
import { CONTRACT_ADDRESSES } from "@/shared/constants/contracts";

export function useMintDemoTokens() {
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const mintDemoTokens = () => {
    writeContract({
      address: CONTRACT_ADDRESSES.sepolia.stakeToken,
      abi: StakeTokenABI,
      functionName: "mintForDemo",
      chainId: sepolia.id,
    });
  };

  return {
    mintDemoTokens,
    isLoading: isPending || isConfirming,
    isSuccess,
    error,
    hash,
    reset,
  };
}
