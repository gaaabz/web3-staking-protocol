import { formatUnits } from "viem";

export function formatTokenAmount(
  amount: bigint,
  decimals: number = 18,
  displayDecimals: number = 4
): string {
  const formatted = formatUnits(amount, decimals);
  const num = parseFloat(formatted);

  if (num === 0) return "0";
  if (num < 0.0001) return "<0.0001";

  return num.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: displayDecimals,
  });
}

export function formatAddress(address: string, chars: number = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatPercentage(
  basisPoints: number,
  decimals: number = 2
): string {
  const percentage = basisPoints / 100;
  return `${percentage.toFixed(decimals)}%`;
}

export function formatAPY(basisPoints: number): string {
  if (basisPoints >= 100000) return ">1000%";
  return formatPercentage(basisPoints);
}
