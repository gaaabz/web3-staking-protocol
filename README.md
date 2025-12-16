# Web3 Staking Protocol

A production-ready, Aave-inspired ERC-20 staking protocol with dynamic rewards, upgradeable architecture (UUPS), multi-pool support, and a professional Next.js dashboard.

## Architecture

```mermaid
flowchart TB
    subgraph Frontend["Frontend (Next.js 15)"]
        direction TB
        UI[UI Components]
        Wagmi[Wagmi + Viem]
        Providers[Web3 Providers]

        UI --> Wagmi
        Wagmi --> Providers
    end

    subgraph Blockchain["Ethereum / Sepolia"]
        direction TB
        subgraph Proxy["ERC1967 Proxy (UUPS)"]
            StakingPool[StakingPool Implementation]
        end

        StakeToken[StakeToken - STK]
        RewardToken[RewardToken - RWD]

        StakingPool -->|"transferFrom"| StakeToken
        StakingPool -->|"mint rewards"| RewardToken
    end

    Frontend <-->|"RPC Calls"| Blockchain

    style Frontend fill:#1a1a2e,stroke:#7c3aed,color:#fff
    style Blockchain fill:#1a1a2e,stroke:#06b6d4,color:#fff
    style Proxy fill:#2d2d44,stroke:#7c3aed,color:#fff
```

## Smart Contract Architecture

```mermaid
classDiagram
    class StakingPool {
        +UUPS Upgradeable
        +stake(amount, poolId)
        +unstake(stakeIndex)
        +claimRewards(stakeIndex)
        +claimAllRewards()
        +emergencyWithdraw(stakeIndex)
        +pendingRewards(user, index)
        +getPoolAPY(poolId)
        -_calculateRewards()
    }

    class StakeToken {
        +ERC20Upgradeable
        +mintForDemo()
        +hasMintedDemo(address)
        -_hasMinted mapping
    }

    class RewardToken {
        +ERC20Upgradeable
        +mint(to, amount)
        +setStakingPool(address)
        -onlyStakingPool modifier
    }

    class Pool {
        <<struct>>
        +uint256 multiplier
        +uint256 totalStaked
        +bool active
    }

    class Stake {
        <<struct>>
        +uint256 amount
        +uint256 poolId
        +uint256 startTime
        +uint256 lastClaimTime
        +uint256 claimedRewards
    }

    StakingPool --> StakeToken : transfers
    StakingPool --> RewardToken : mints
    StakingPool *-- Pool : manages
    StakingPool *-- Stake : tracks
```

## Staking Flow

```mermaid
sequenceDiagram
    autonumber
    participant User
    participant Frontend
    participant StakingPool
    participant StakeToken
    participant RewardToken

    Note over User,RewardToken: Staking Flow

    User->>Frontend: Enter stake amount
    Frontend->>StakeToken: approve(stakingPool, amount)
    StakeToken-->>Frontend: Approval confirmed

    Frontend->>StakingPool: stake(amount, poolId)
    StakingPool->>StakeToken: transferFrom(user, pool, amount)
    StakingPool-->>Frontend: Stake created
    Frontend-->>User: Success notification

    Note over User,RewardToken: Claim Rewards Flow

    User->>Frontend: Click "Claim Rewards"
    Frontend->>StakingPool: claimRewards(stakeIndex)
    StakingPool->>StakingPool: _calculateRewards()
    StakingPool->>RewardToken: mint(user, rewards)
    RewardToken-->>User: RWD tokens received

    Note over User,RewardToken: Unstake Flow

    User->>Frontend: Click "Unstake"
    Frontend->>StakingPool: unstake(stakeIndex)
    StakingPool->>RewardToken: mint(user, pendingRewards)
    StakingPool->>StakeToken: transfer(user, stakedAmount)
    StakeToken-->>User: STK tokens returned
```

## Reward Calculation Flow

```mermaid
flowchart LR
    subgraph Inputs
        A[Staked Amount]
        B[Time Delta]
        C[Emission Rate]
        D[Pool Multiplier]
    end

    subgraph Calculation
        E[/"rewards = (amount × time × rate × multiplier) / PRECISION"/]
    end

    subgraph Pools
        F[Linear Pool<br/>1.0x Multiplier]
        G[Compound Pool<br/>1.5x Multiplier]
    end

    A --> E
    B --> E
    C --> E
    D --> E

    F --> D
    G --> D

    E --> H[Pending Rewards]

    style E fill:#7c3aed,stroke:#fff,color:#fff
    style H fill:#06b6d4,stroke:#fff,color:#fff
```

## Frontend Architecture

```mermaid
flowchart TB
    subgraph App["App Layer"]
        Layout[layout.tsx]
        Page[page.tsx]
    end

    subgraph Features["Feature Modules"]
        Wallet[wallet/]
        Balances[balances/]
        Staking[staking/]
        Rewards[rewards/]
        Demo[demo/]
    end

    subgraph Components["Shared Components"]
        Button[Button]
        Card[Card]
        Input[Input]
        Modal[Modal]
        Skeleton[Skeleton]
    end

    subgraph Providers["Providers"]
        Web3Provider[Web3Provider]
        QueryClient[QueryClient]
    end

    Layout --> Page
    Page --> Features

    Wallet --> Components
    Balances --> Components
    Staking --> Components
    Rewards --> Components
    Demo --> Components

    Features --> Providers
    Providers --> Wagmi[Wagmi Config]

    style App fill:#1a1a2e,stroke:#7c3aed,color:#fff
    style Features fill:#2d2d44,stroke:#06b6d4,color:#fff
    style Components fill:#2d2d44,stroke:#22c55e,color:#fff
    style Providers fill:#2d2d44,stroke:#f59e0b,color:#fff
```

## User Journey

```mermaid
stateDiagram-v2
    [*] --> Disconnected

    Disconnected --> Connected: Connect Wallet
    Connected --> Disconnected: Disconnect

    Connected --> HasTokens: Mint Demo Tokens
    Connected --> HasTokens: Already has STK

    HasTokens --> Staking: Approve & Stake
    Staking --> HasStakes: Stake Confirmed

    HasStakes --> Staking: Stake More
    HasStakes --> ClaimRewards: Claim
    HasStakes --> Unstaked: Unstake

    ClaimRewards --> HasStakes: Continue Staking
    Unstaked --> HasTokens: Stake Again
    Unstaked --> [*]: Exit

    note right of HasStakes
        Rewards accumulate
        over time based on
        pool multiplier
    end note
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

| Contract | Address |
|----------|---------|
| StakeToken | `0xFEFc02B63bB6081c01ed254975987bD06d703D80` |
| RewardToken | `0x703a5b16492844cF66796d7fe00F31D8786c30dc` |
| StakingPool | `0xdc265FB0eb0630fB435911aDDA57FDEE7E57B14C` |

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
