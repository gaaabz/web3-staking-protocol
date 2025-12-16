import { type Address } from "viem";

export const CONTRACT_ADDRESSES = {
  sepolia: {
    stakeToken: (process.env.NEXT_PUBLIC_STAKE_TOKEN_ADDRESS ||
      "0x0000000000000000000000000000000000000000") as Address,
    rewardToken: (process.env.NEXT_PUBLIC_REWARD_TOKEN_ADDRESS ||
      "0x0000000000000000000000000000000000000000") as Address,
    stakingPool: (process.env.NEXT_PUBLIC_STAKING_POOL_ADDRESS ||
      "0x0000000000000000000000000000000000000000") as Address,
  },
} as const;

export type SupportedChainId = keyof typeof CONTRACT_ADDRESSES;

export function getContractAddress(
  chainId: SupportedChainId,
  contract: keyof (typeof CONTRACT_ADDRESSES)["sepolia"]
): Address {
  return CONTRACT_ADDRESSES[chainId][contract];
}

export const POOL_IDS = {
  LINEAR: 0n,
  COMPOUND: 1n,
} as const;

export const POOL_NAMES: Record<number, string> = {
  0: "Linear",
  1: "Compound",
};

export const POOL_DESCRIPTIONS: Record<number, string> = {
  0: "Standard rewards, claim anytime",
  1: "1.5x multiplier for higher APY",
};
