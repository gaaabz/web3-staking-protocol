"use client";

import { useState, useRef, useEffect } from "react";
import { useWalletConnection } from "../../hooks/useWalletConnection";
import { formatAddress } from "@/shared/lib/format";
import { cn } from "@/shared/lib/cn";
import { Modal, ModalHeader, ModalBody } from "@/client/components/Modal";
import styles from "./ConnectWalletButton.module.css";

const WalletIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
    <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
  </svg>
);

const DisconnectIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const SwitchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export function ConnectWalletButton() {
  const {
    address,
    isConnected,
    isConnecting,
    isWrongNetwork,
    isSwitchingNetwork,
    connectors,
    connectWallet,
    disconnect,
    switchToSepolia,
  } = useWalletConnection();

  const [showModal, setShowModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleConnect = (connectorId: string) => {
    connectWallet(connectorId);
    setShowModal(false);
  };

  if (isWrongNetwork) {
    return (
      <button
        className={cn(
          styles["wallet-button__trigger"],
          styles["wallet-button__trigger--wrong-network"]
        )}
        onClick={switchToSepolia}
        disabled={isSwitchingNetwork}
      >
        <SwitchIcon />
        {isSwitchingNetwork ? "Switching..." : "Switch to Sepolia"}
      </button>
    );
  }

  if (!isConnected) {
    return (
      <>
        <button
          className={cn(
            styles["wallet-button__trigger"],
            styles["wallet-button__trigger--connect"]
          )}
          onClick={() => setShowModal(true)}
          disabled={isConnecting}
        >
          <WalletIcon />
          {isConnecting ? "Connecting..." : "Connect Wallet"}
        </button>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} size="sm">
          <ModalHeader title="Connect Wallet" onClose={() => setShowModal(false)} />
          <ModalBody>
            <div className={styles["connectors-list"]}>
              {connectors.map((connector) => (
                <button
                  key={connector.id}
                  className={styles["connector-button"]}
                  onClick={() => handleConnect(connector.id)}
                >
                  {connector.icon && (
                    <img
                      src={connector.icon}
                      alt={connector.name}
                      className={styles["connector-button__icon"]}
                    />
                  )}
                  <span className={styles["connector-button__name"]}>
                    {connector.name}
                  </span>
                </button>
              ))}
            </div>
          </ModalBody>
        </Modal>
      </>
    );
  }

  return (
    <div className={styles["wallet-button"]} ref={dropdownRef}>
      <button
        className={cn(
          styles["wallet-button__trigger"],
          styles["wallet-button__trigger--connected"]
        )}
        onClick={() => setShowDropdown(!showDropdown)}
      >
        <span className={styles["wallet-button__indicator"]} />
        <span className={styles["wallet-button__address"]}>
          {formatAddress(address || "")}
        </span>
      </button>

      {showDropdown && (
        <div className={styles["wallet-button__dropdown"]}>
          <button
            className={cn(
              styles["wallet-button__dropdown-item"],
              styles["wallet-button__dropdown-item--danger"]
            )}
            onClick={() => {
              disconnect();
              setShowDropdown(false);
            }}
          >
            <DisconnectIcon />
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
