"use client";

import { useAccount } from "wagmi";
import { ConnectWalletButton } from "@/client/features/wallet";
import {
  BalanceCard,
  useStakeTokenBalance,
  useRewardTokenBalance,
} from "@/client/features/balances";
import { StakeForm, ActiveStakesList, useTotalStaked } from "@/client/features/staking";
import { RewardsPanel } from "@/client/features/rewards";
import { GetDemoTokensButton } from "@/client/features/demo";
import { formatTokenAmount } from "@/shared/lib/format";
import styles from "./page.module.css";

const WalletIcon = () => (
  <svg
    className={styles["connect-prompt__icon"]}
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"
    />
  </svg>
);

function ConnectPrompt() {
  return (
    <div className={styles["connect-prompt"]}>
      <WalletIcon />
      <h2 className={styles["connect-prompt__title"]}>Connect Your Wallet</h2>
      <p className={styles["connect-prompt__text"]}>
        Connect your wallet to start staking and earning rewards
      </p>
      <ConnectWalletButton />
    </div>
  );
}

function Dashboard() {
  const { balance: stakeBalance, isLoading: isStakeLoading } =
    useStakeTokenBalance();
  const { balance: rewardBalance, isLoading: isRewardLoading } =
    useRewardTokenBalance();
  const { totalStaked } = useTotalStaked();

  return (
    <div className={styles.dashboard}>
      <div className={styles["dashboard__sidebar"]}>
        <GetDemoTokensButton />

        <div className={styles["stats-grid"]}>
          <BalanceCard
            title="Available to Stake"
            balance={stakeBalance}
            symbol="STK"
            type="stake"
            isLoading={isStakeLoading}
          />
          <BalanceCard
            title="Reward Balance"
            balance={rewardBalance}
            symbol="RWD"
            type="reward"
            isLoading={isRewardLoading}
          />
        </div>

        <RewardsPanel />

        <div className={styles.section}>
          <div className={styles["section__header"]}>
            <h2 className={styles["section__title"]}>Protocol Stats</h2>
          </div>
          <div className={styles["section__body"]}>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted">Total Value Locked</span>
                <span className="font-semibold">
                  {totalStaked ? formatTokenAmount(totalStaked) : "0"} STK
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Network</span>
                <span className="font-semibold">Sepolia</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles["dashboard__main"]}>
        <div className={styles.section}>
          <div className={styles["section__header"]}>
            <h2 className={styles["section__title"]}>Stake Tokens</h2>
          </div>
          <div className={styles["section__body"]}>
            <StakeForm />
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles["section__header"]}>
            <h2 className={styles["section__title"]}>Your Active Stakes</h2>
          </div>
          <div className={styles["section__body"]}>
            <ActiveStakesList />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { isConnected } = useAccount();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles["header__container"]}>
          <div className={styles["header__logo"]}>
            <div className={styles["header__logo-icon"]}>W3</div>
            <span className={styles["header__logo-text"]}>Staking Protocol</span>
          </div>

          <div className="flex items-center gap-4">
            <div className={styles["header__network"]}>
              <span className={styles["header__network-dot"]} />
              Sepolia Testnet
            </div>
            <ConnectWalletButton />
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <h1 className={styles["hero__title"]}>
            Stake & Earn Rewards
          </h1>
          <p className={styles["hero__subtitle"]}>
            Stake your STK tokens to earn RWD rewards. Choose between Linear and
            Compound pools with different reward multipliers.
          </p>
        </div>

        {isConnected ? <Dashboard /> : <ConnectPrompt />}
      </main>
    </div>
  );
}
