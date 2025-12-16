# Web3 Staking Protocol

A production-ready, Aave-inspired ERC-20 staking protocol with dynamic rewards, upgradeable architecture (UUPS), multi-pool support, and a professional Next.js dashboard.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  Next.js 15 + TypeScript + Wagmi + Viem + Tailwind v4           │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐     │
│  │   Wallet    │  Balances   │   Staking   │   Rewards   │     │
│  │   Connect   │   Display   │   Actions   │   Claim     │     │
│  └─────────────┴─────────────┴─────────────┴─────────────┘     │
└────────────────────────────┬────────────────────────────────────┘
                             │ RPC (Viem)
┌────────────────────────────┴────────────────────────────────────┐
│                      SMART CONTRACTS                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              ERC1967 Proxy (UUPS)                        │   │
│  │  ┌─────────────────────────────────────────────────┐    │   │
│  │  │         StakingPool Implementation              │    │   │
│  │  │  - Multi-pool (Linear + Compound)               │    │   │
│  │  │  - Lazy reward calculation                      │    │   │
│  │  │  - On-chain APY                                 │    │   │
│  │  └─────────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ┌──────────────────┐        ┌──────────────────┐              │
│  │   StakeToken     │        │   RewardToken    │              │
│  │   (mintForDemo)  │        │  (onlyStaking)   │              │
│  └──────────────────┘        └──────────────────┘              │
└─────────────────────────────────────────────────────────────────┘
```

## Features

### Smart Contracts
- **UUPS Upgradeable**: All contracts use OpenZeppelin's UUPS proxy pattern for safe upgrades
- **Multi-Pool Staking**: Linear (1x) and Compound (1.5x multiplier) pools
- **Lazy Reward Calculation**: Gas-efficient on-chain reward computation
- **Demo-Friendly**: Mint 1,000 STK tokens per wallet for testing
- **Security**: ReentrancyGuard, Pausable, SafeERC20, access control

### Frontend
- **Modern Stack**: Next.js 15 (App Router), TypeScript, Tailwind CSS v4
- **Web3 Integration**: Wagmi v2, Viem, TanStack Query
- **Responsive Design**: Mobile-first, professional DeFi UI
- **Real-time Updates**: Automatic balance and rewards refresh

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm
- Foundry (for smart contracts)

### Smart Contracts

```bash
cd contracts

# Install dependencies
forge install

# Run tests
forge test

# Deploy to local network
anvil # In another terminal
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast

# Deploy to Sepolia
forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --broadcast --verify
```

### Frontend

```bash
cd frontend

# Install dependencies
pnpm install

# Set environment variables
cp .env.example .env.local
# Edit .env.local with your contract addresses

# Run development server
pnpm dev
```

## Contract Addresses (Sepolia)

After deployment, update your `.env.local`:

```env
NEXT_PUBLIC_STAKE_TOKEN_ADDRESS=<deployed_address>
NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=<deployed_address>
NEXT_PUBLIC_STAKING_POOL_ADDRESS=<deployed_address>
```

## Contract Documentation

### StakeToken (STK)
ERC-20 token used for staking. Features a demo mint function for testing.

| Function | Description |
|----------|-------------|
| `mintForDemo()` | Mint 1,000 STK tokens (once per wallet) |
| `hasMintedDemo(address)` | Check if wallet has claimed demo tokens |

### RewardToken (RWD)
ERC-20 token distributed as staking rewards. Only minted by StakingPool.

### StakingPool
Core staking contract with multi-pool support.

| Function | Description |
|----------|-------------|
| `stake(amount, poolId)` | Stake tokens in a pool (0=Linear, 1=Compound) |
| `unstake(stakeIndex)` | Withdraw stake and claim rewards |
| `claimRewards(stakeIndex)` | Claim pending rewards |
| `claimAllRewards()` | Claim all pending rewards |
| `emergencyWithdraw(stakeIndex)` | Withdraw without rewards |
| `pendingRewards(user, stakeIndex)` | View pending rewards |
| `getPoolAPY(poolId)` | Get current APY in basis points |

## Reward Mechanics

### Pools

| Pool | Multiplier | Description |
|------|------------|-------------|
| Linear (0) | 1.0x | Standard rewards, manual claim |
| Compound (1) | 1.5x | Higher APY with bonus multiplier |

### APY Calculation

```
rewards = (stakedAmount × timeDelta × emissionRate × multiplier) / (PRECISION × BASIS_POINTS)
```

Default emission rate: `1e14` (0.0001 tokens per second per staked token)

### Example
- Stake 1,000 STK in Compound pool (1.5x)
- After 1 day: ~12.96 RWD earned
- APY varies based on total staked

## Project Structure

```
web3-staking-protocol/
├── contracts/                    # Foundry smart contracts
│   ├── src/
│   │   ├── StakeToken.sol
│   │   ├── RewardToken.sol
│   │   ├── StakingPool.sol
│   │   └── interfaces/
│   ├── script/
│   │   └── Deploy.s.sol
│   └── test/
│       └── StakingPool.t.sol
│
└── frontend/                     # Next.js frontend
    └── src/
        ├── app/                  # Routing
        ├── client/               # Client components
        │   ├── components/       # UI components
        │   ├── features/         # Feature modules
        │   └── providers/        # React providers
        ├── contracts/            # ABIs & config
        └── shared/               # Shared utilities
```

## Development

### Running Tests

```bash
cd contracts
forge test -vvv
```

### Code Style
- Smart Contracts: Solidity style guide, custom errors
- Frontend: TypeScript strict mode, CSS Modules + BEM + @apply

## Security Considerations

### Smart Contracts
- ReentrancyGuard on all state-changing functions
- Pausable for emergency stops
- SafeERC20 for token transfers
- Proper access control (Ownable)
- Storage gaps for upgrades

### Frontend
- Input validation with Zod
- Transaction confirmation UI
- Error boundaries

## License

MIT

## Acknowledgments

- OpenZeppelin Contracts
- Foundry
- Wagmi/Viem
- Tailwind CSS
