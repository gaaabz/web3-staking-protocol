import { http, createConfig, cookieStorage, createStorage } from "wagmi";
import { sepolia, mainnet } from "wagmi/chains";

// Note: Connectors are not explicitly defined to avoid bundling all
// wagmi connector dependencies which causes build issues.
// Wagmi will auto-detect injected wallets (MetaMask, etc.)

export const wagmiConfig = createConfig({
  chains: [sepolia, mainnet],
  ssr: true,
  storage: createStorage({
    storage: cookieStorage,
  }),
  transports: {
    [sepolia.id]: http(
      process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL ||
        "https://eth-sepolia.g.alchemy.com/v2/demo"
    ),
    [mainnet.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
