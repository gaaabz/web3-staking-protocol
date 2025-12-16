"use client";

import { useEffect } from "react";
import { useHasMintedDemo } from "@/client/features/balances";
import { useMintDemoTokens } from "../../hooks/useDemoTokens";
import { Skeleton } from "@/client/components/Skeleton";
import styles from "./GetDemoTokensButton.module.css";

const SparklesIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M19 17v4" />
    <path d="M3 5h4" />
    <path d="M17 19h4" />
  </svg>
);

const CheckIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ArrowRightIcon = () => (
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
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export function GetDemoTokensButton() {
  const { hasMinted, isLoading: isCheckingMinted, refetch } = useHasMintedDemo();
  const { mintDemoTokens, isLoading: isMinting, isSuccess } = useMintDemoTokens();

  useEffect(() => {
    if (isSuccess) {
      refetch();
    }
  }, [isSuccess, refetch]);

  if (isCheckingMinted) {
    return <Skeleton height={76} className="rounded-xl" />;
  }

  if (hasMinted) {
    return (
      <div className={styles["demo-button__minted"]}>
        <div className={styles["demo-button__minted-icon"]}>
          <CheckIcon />
        </div>
        <span className={styles["demo-button__minted-text"]}>
          Demo tokens already claimed
        </span>
      </div>
    );
  }

  return (
    <button
      className={styles["demo-button"]}
      onClick={mintDemoTokens}
      disabled={isMinting}
    >
      <div className={styles["demo-button__content"]}>
        <div className={styles["demo-button__icon"]}>
          <SparklesIcon />
        </div>
        <div className={styles["demo-button__text"]}>
          <div className={styles["demo-button__title"]}>
            {isMinting ? "Minting..." : "Get Demo Tokens"}
          </div>
          <div className={styles["demo-button__subtitle"]}>
            Receive 1,000 STK tokens for testing
          </div>
        </div>
      </div>
      {!isMinting && (
        <div className={styles["demo-button__action"]}>
          <ArrowRightIcon />
        </div>
      )}
    </button>
  );
}
