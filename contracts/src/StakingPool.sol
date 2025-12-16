// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Initializable } from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import { OwnableUpgradeable } from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import { PausableUpgradeable } from "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import { UUPSUpgradeable } from "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import { IStakingPool } from "./interfaces/IStakingPool.sol";
import { IRewardToken } from "./interfaces/IRewardToken.sol";

/**
 * @title StakingPool
 * @author Web3 Staking Protocol
 * @notice Upgradeable multi-pool staking contract with lazy reward calculation
 * @dev Implements UUPS proxy pattern with two pool types: linear and compound rewards
 */
contract StakingPool is
    Initializable,
    OwnableUpgradeable,
    PausableUpgradeable,
    ReentrancyGuard,
    UUPSUpgradeable,
    IStakingPool
{
    using SafeERC20 for IERC20;

    // ============ Constants ============

    /// @notice Precision for calculations (1e18)
    uint256 public constant PRECISION = 1e18;

    /// @notice Basis points denominator (10000 = 100%)
    uint256 public constant BASIS_POINTS = 10_000;

    /// @notice Seconds in a year for APY calculation
    uint256 public constant SECONDS_PER_YEAR = 365 days;

    /// @notice Pool ID for linear rewards
    uint256 public constant POOL_LINEAR = 0;

    /// @notice Pool ID for compound rewards
    uint256 public constant POOL_COMPOUND = 1;

    // ============ State Variables ============

    /// @notice The token used for staking
    IERC20 public stakeToken;

    /// @notice The token used for rewards
    IRewardToken public rewardToken;

    /// @notice Emission rate (reward tokens per second per staked token, scaled by PRECISION)
    uint256 public emissionRate;

    /// @notice Total amount of tokens staked across all pools
    uint256 public totalStaked;

    /// @notice Total amount staked per pool
    mapping(uint256 => uint256) public totalStakedPerPool;

    /// @notice Pool configurations
    mapping(uint256 => PoolConfig) private _pools;

    /// @notice User stake positions
    mapping(address => StakePosition[]) private _userStakes;

    // ============ Storage Gap ============

    /// @dev Reserved storage space for future upgrades
    uint256[44] private __gap;

    // ============ Errors ============

    error InvalidPool();
    error PoolNotActive();
    error InvalidAmount();
    error InvalidStakeIndex();
    error NoRewardsToClaim();
    error ZeroAddress();

    // ============ Constructor ============

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    // ============ Initializer ============

    /**
     * @notice Initializes the StakingPool contract
     * @param _stakeToken The address of the stake token
     * @param _rewardToken The address of the reward token
     * @param _emissionRate Initial emission rate (scaled by PRECISION)
     * @param initialOwner The address of the initial owner
     */
    function initialize(
        address _stakeToken,
        address _rewardToken,
        uint256 _emissionRate,
        address initialOwner
    )
        external
        initializer
    {
        if (_stakeToken == address(0) || _rewardToken == address(0)) {
            revert ZeroAddress();
        }

        __Ownable_init(initialOwner);
        __Pausable_init();

        stakeToken = IERC20(_stakeToken);
        rewardToken = IRewardToken(_rewardToken);
        emissionRate = _emissionRate;

        // Initialize Pool 0: Linear rewards (1x multiplier)
        _pools[POOL_LINEAR] = PoolConfig({ multiplier: BASIS_POINTS, isCompound: false, isActive: true });

        // Initialize Pool 1: Compound rewards (1.5x multiplier)
        _pools[POOL_COMPOUND] = PoolConfig({ multiplier: 15_000, isCompound: true, isActive: true });

        emit PoolUpdated(POOL_LINEAR, BASIS_POINTS, false, true);
        emit PoolUpdated(POOL_COMPOUND, 15_000, true, true);
    }

    // ============ External User Functions ============

    /**
     * @notice Stakes tokens into a specific pool
     * @param amount The amount of tokens to stake
     * @param poolId The pool to stake in
     */
    function stake(uint256 amount, uint256 poolId) external override nonReentrant whenNotPaused {
        if (amount == 0) {
            revert InvalidAmount();
        }
        if (poolId > POOL_COMPOUND) {
            revert InvalidPool();
        }
        if (!_pools[poolId].isActive) {
            revert PoolNotActive();
        }

        // Transfer tokens from user
        stakeToken.safeTransferFrom(msg.sender, address(this), amount);

        // Create new stake position
        uint256 stakeIndex = _userStakes[msg.sender].length;
        _userStakes[msg.sender].push(
            StakePosition({ amount: amount, rewardDebt: 0, lastUpdate: block.timestamp, poolId: poolId })
        );

        // Update totals
        totalStaked += amount;
        totalStakedPerPool[poolId] += amount;

        emit StakeCreated(msg.sender, stakeIndex, amount, poolId);
    }

    /**
     * @notice Unstakes tokens from a specific stake position
     * @param stakeIndex The index of the stake position
     */
    function unstake(uint256 stakeIndex) external override nonReentrant whenNotPaused {
        if (stakeIndex >= _userStakes[msg.sender].length) {
            revert InvalidStakeIndex();
        }

        StakePosition storage position = _userStakes[msg.sender][stakeIndex];
        if (position.amount == 0) {
            revert InvalidAmount();
        }

        // Calculate and distribute pending rewards first
        uint256 rewards = _calculatePendingRewards(position);
        if (rewards > 0) {
            _distributeRewards(msg.sender, stakeIndex, rewards, position.poolId);
        }

        uint256 amount = position.amount;
        uint256 poolId = position.poolId;

        // Update totals
        totalStaked -= amount;
        totalStakedPerPool[poolId] -= amount;

        // Clear position (keeping array structure intact)
        position.amount = 0;
        position.rewardDebt = 0;
        position.lastUpdate = block.timestamp;

        // Transfer tokens back to user
        stakeToken.safeTransfer(msg.sender, amount);

        emit Unstaked(msg.sender, stakeIndex, amount);
    }

    /**
     * @notice Claims pending rewards for a specific stake position
     * @param stakeIndex The index of the stake position
     */
    function claimRewards(uint256 stakeIndex) external override nonReentrant whenNotPaused {
        if (stakeIndex >= _userStakes[msg.sender].length) {
            revert InvalidStakeIndex();
        }

        StakePosition storage position = _userStakes[msg.sender][stakeIndex];
        if (position.amount == 0) {
            revert InvalidAmount();
        }

        uint256 rewards = _calculatePendingRewards(position);
        if (rewards == 0) {
            revert NoRewardsToClaim();
        }

        _distributeRewards(msg.sender, stakeIndex, rewards, position.poolId);
        position.lastUpdate = block.timestamp;
        position.rewardDebt = 0;
    }

    /**
     * @notice Claims all pending rewards from all stake positions
     */
    function claimAllRewards() external override nonReentrant whenNotPaused {
        StakePosition[] storage positions = _userStakes[msg.sender];
        uint256 totalRewards = 0;

        for (uint256 i = 0; i < positions.length; i++) {
            if (positions[i].amount > 0) {
                uint256 rewards = _calculatePendingRewards(positions[i]);
                if (rewards > 0) {
                    _distributeRewards(msg.sender, i, rewards, positions[i].poolId);
                    positions[i].lastUpdate = block.timestamp;
                    positions[i].rewardDebt = 0;
                    totalRewards += rewards;
                }
            }
        }

        if (totalRewards == 0) {
            revert NoRewardsToClaim();
        }
    }

    /**
     * @notice Emergency withdrawal without claiming rewards
     * @param stakeIndex The index of the stake position
     */
    function emergencyWithdraw(uint256 stakeIndex) external override nonReentrant {
        if (stakeIndex >= _userStakes[msg.sender].length) {
            revert InvalidStakeIndex();
        }

        StakePosition storage position = _userStakes[msg.sender][stakeIndex];
        if (position.amount == 0) {
            revert InvalidAmount();
        }

        uint256 amount = position.amount;
        uint256 poolId = position.poolId;

        // Update totals
        totalStaked -= amount;
        totalStakedPerPool[poolId] -= amount;

        // Clear position
        position.amount = 0;
        position.rewardDebt = 0;
        position.lastUpdate = block.timestamp;

        // Transfer tokens back to user
        stakeToken.safeTransfer(msg.sender, amount);

        emit EmergencyWithdraw(msg.sender, stakeIndex, amount);
    }

    // ============ View Functions ============

    /**
     * @notice Calculates pending rewards for a user's stake position
     * @param user The user address
     * @param stakeIndex The index of the stake position
     * @return The amount of pending rewards
     */
    function pendingRewards(address user, uint256 stakeIndex) external view override returns (uint256) {
        if (stakeIndex >= _userStakes[user].length) {
            return 0;
        }

        StakePosition storage position = _userStakes[user][stakeIndex];
        if (position.amount == 0) {
            return 0;
        }

        return _calculatePendingRewards(position);
    }

    /**
     * @notice Returns the total pending rewards for a user across all positions
     * @param user The user address
     * @return total The total amount of pending rewards
     */
    function totalPendingRewards(address user) external view override returns (uint256 total) {
        StakePosition[] storage positions = _userStakes[user];

        for (uint256 i = 0; i < positions.length; i++) {
            if (positions[i].amount > 0) {
                total += _calculatePendingRewards(positions[i]);
            }
        }
    }

    /**
     * @notice Calculates the APY for a specific pool
     * @param poolId The pool ID
     * @return apy The APY in basis points (10000 = 100%)
     */
    function getPoolAPY(uint256 poolId) external view override returns (uint256 apy) {
        PoolConfig storage pool = _pools[poolId];
        uint256 poolTotal = totalStakedPerPool[poolId];

        if (poolTotal == 0) {
            // Return max theoretical APY when no stakes (capped at 1000%)
            return 100_000;
        }

        // APY calculation:
        // yearlyRewardsPerToken = emissionRate * SECONDS_PER_YEAR
        // APY (in basis points) = (yearlyRewardsPerToken * multiplier) / BASIS_POINTS
        //
        // emissionRate is scaled by PRECISION (1e18)
        // Result should be in basis points (10000 = 100%)

        // Calculate: (emissionRate * SECONDS_PER_YEAR * multiplier) / PRECISION
        // Then normalize to basis points by dividing by poolTotal/PRECISION
        uint256 yearlyEmission = emissionRate * SECONDS_PER_YEAR;
        apy = (yearlyEmission * pool.multiplier) / BASIS_POINTS;

        // Cap APY at a reasonable maximum (1000% = 100000 basis points)
        if (apy > 100_000) {
            apy = 100_000;
        }
    }

    /**
     * @notice Returns all stake positions for a user
     * @param user The user address
     * @return Array of stake positions
     */
    function getUserStakes(address user) external view override returns (StakePosition[] memory) {
        return _userStakes[user];
    }

    /**
     * @notice Returns the number of stake positions for a user
     * @param user The user address
     * @return The number of positions
     */
    function getUserStakeCount(address user) external view override returns (uint256) {
        return _userStakes[user].length;
    }

    /**
     * @notice Returns the pool configuration
     * @param poolId The pool ID
     * @return The pool configuration
     */
    function getPoolConfig(uint256 poolId) external view override returns (PoolConfig memory) {
        return _pools[poolId];
    }

    // ============ Admin Functions ============

    /**
     * @notice Sets the emission rate for rewards
     * @param rate The new emission rate
     */
    function setEmissionRate(uint256 rate) external override onlyOwner {
        uint256 oldRate = emissionRate;
        emissionRate = rate;

        emit EmissionRateUpdated(oldRate, rate);
    }

    /**
     * @notice Sets the multiplier for a specific pool
     * @param poolId The pool ID
     * @param multiplier The new multiplier
     */
    function setPoolMultiplier(uint256 poolId, uint256 multiplier) external override onlyOwner {
        if (poolId > POOL_COMPOUND) {
            revert InvalidPool();
        }

        PoolConfig storage pool = _pools[poolId];
        pool.multiplier = multiplier;

        emit PoolUpdated(poolId, multiplier, pool.isCompound, pool.isActive);
    }

    /**
     * @notice Activates or deactivates a pool
     * @param poolId The pool ID
     * @param isActive The new active status
     */
    function setPoolActive(uint256 poolId, bool isActive) external override onlyOwner {
        if (poolId > POOL_COMPOUND) {
            revert InvalidPool();
        }

        PoolConfig storage pool = _pools[poolId];
        pool.isActive = isActive;

        emit PoolUpdated(poolId, pool.multiplier, pool.isCompound, isActive);
    }

    /**
     * @notice Pauses the contract
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpauses the contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    // ============ Internal Functions ============

    /**
     * @notice Calculates pending rewards for a stake position using lazy calculation
     * @dev Formula: (amount * timeDelta * emissionRate * multiplier) / PRECISION
     * @param position The stake position
     * @return rewards The calculated pending rewards
     */
    function _calculatePendingRewards(StakePosition storage position) internal view returns (uint256 rewards) {
        if (position.amount == 0) {
            return 0;
        }

        uint256 timeDelta = block.timestamp - position.lastUpdate;
        if (timeDelta == 0) {
            return position.rewardDebt;
        }

        PoolConfig storage pool = _pools[position.poolId];

        // rewards = (amount * timeDelta * emissionRate * multiplier) / (PRECISION * BASIS_POINTS)
        rewards = (position.amount * timeDelta * emissionRate * pool.multiplier) / (PRECISION * BASIS_POINTS);

        // Add any accumulated debt
        rewards += position.rewardDebt;
    }

    /**
     * @notice Distributes rewards to the user
     * @dev For compound pool, rewards accumulate to rewardDebt and are minted all at once
     *      The compound effect comes from the higher multiplier (1.5x)
     * @param user The user address
     * @param stakeIndex The stake index
     * @param rewards The reward amount
     * @param poolId The pool ID
     */
    function _distributeRewards(address user, uint256 stakeIndex, uint256 rewards, uint256 poolId) internal {
        PoolConfig storage pool = _pools[poolId];

        // Mint rewards to user
        rewardToken.mint(user, rewards);

        if (pool.isCompound) {
            emit RewardsCompounded(user, stakeIndex, rewards);
        } else {
            emit RewardsClaimed(user, stakeIndex, rewards);
        }
    }

    /**
     * @notice Authorizes contract upgrades
     * @param newImplementation The address of the new implementation
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner { }
}
