"use client";

import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from "wagmi";
import { sepolia } from "wagmi/chains";

export function useWalletConnection() {
  const { address, isConnected, isConnecting } = useAccount();
  const { connect, connectors, isPending: isConnectPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChain, isPending: isSwitchPending } = useSwitchChain();

  const isWrongNetwork = isConnected && chainId !== sepolia.id;

  const connectWallet = (connectorId?: string) => {
    const connector = connectorId
      ? connectors.find((c) => c.id === connectorId)
      : connectors[0];

    if (connector) {
      connect({ connector });
    }
  };

  const switchToSepolia = () => {
    switchChain({ chainId: sepolia.id });
  };

  return {
    address,
    isConnected,
    isConnecting: isConnecting || isConnectPending,
    isWrongNetwork,
    isSwitchingNetwork: isSwitchPending,
    connectors,
    chainId,
    connectWallet,
    disconnect,
    switchToSepolia,
  };
}
