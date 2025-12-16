// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IStakingPool
 * @notice Interface for the upgradeable multi-pool staking contract
 */
interface IStakingPool {
    // ============ Structs ============

    struct StakePosition {
        uint256 amount;
        uint256 rewardDebt;
        uint256 lastUpdate;
        uint256 poolId;
    }

    struct PoolConfig {
        uint256 multiplier;
        bool isCompound;
        bool isActive;
    }

    // ============ Events ============

    event StakeCreated(address indexed user, uint256 indexed stakeIndex, uint256 amount, uint256 poolId);
    event Unstaked(address indexed user, uint256 indexed stakeIndex, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 indexed stakeIndex, uint256 amount);
    event RewardsCompounded(address indexed user, uint256 indexed stakeIndex, uint256 amount);
    event EmergencyWithdraw(address indexed user, uint256 indexed stakeIndex, uint256 amount);
    event PoolUpdated(uint256 indexed poolId, uint256 multiplier, bool isCompound, bool isActive);
    event EmissionRateUpdated(uint256 oldRate, uint256 newRate);

    // ============ User Functions ============

    /**
     * @notice Stakes tokens into a specific pool
     * @param amount The amount of tokens to stake
     * @param poolId The pool to stake in (0 = linear, 1 = compound)
     */
    function stake(uint256 amount, uint256 poolId) external;

    /**
     * @notice Unstakes tokens from a specific stake position
     * @param stakeIndex The index of the stake position to unstake
     */
    function unstake(uint256 stakeIndex) external;

    /**
     * @notice Claims pending rewards for a specific stake position
     * @param stakeIndex The index of the stake position
     */
    function claimRewards(uint256 stakeIndex) external;

    /**
     * @notice Claims all pending rewards from all stake positions
     */
    function claimAllRewards() external;

    /**
     * @notice Emergency withdrawal without claiming rewards
     * @param stakeIndex The index of the stake position
     */
    function emergencyWithdraw(uint256 stakeIndex) external;

    // ============ View Functions ============

    /**
     * @notice Calculates pending rewards for a user's stake position
     * @param user The user address
     * @param stakeIndex The index of the stake position
     * @return The amount of pending rewards
     */
    function pendingRewards(address user, uint256 stakeIndex) external view returns (uint256);

    /**
     * @notice Returns the total pending rewards for a user across all positions
     * @param user The user address
     * @return The total amount of pending rewards
     */
    function totalPendingRewards(address user) external view returns (uint256);

    /**
     * @notice Calculates the APY for a specific pool
     * @param poolId The pool ID
     * @return The APY in basis points (10000 = 100%)
     */
    function getPoolAPY(uint256 poolId) external view returns (uint256);

    /**
     * @notice Returns all stake positions for a user
     * @param user The user address
     * @return Array of stake positions
     */
    function getUserStakes(address user) external view returns (StakePosition[] memory);

    /**
     * @notice Returns the number of stake positions for a user
     * @param user The user address
     * @return The number of positions
     */
    function getUserStakeCount(address user) external view returns (uint256);

    /**
     * @notice Returns the pool configuration
     * @param poolId The pool ID
     * @return The pool configuration
     */
    function getPoolConfig(uint256 poolId) external view returns (PoolConfig memory);

    // ============ Admin Functions ============

    /**
     * @notice Sets the emission rate for rewards
     * @param rate The new emission rate (rewards per second per token staked)
     */
    function setEmissionRate(uint256 rate) external;

    /**
     * @notice Sets the multiplier for a specific pool
     * @param poolId The pool ID
     * @param multiplier The new multiplier (in basis points, 10000 = 1x)
     */
    function setPoolMultiplier(uint256 poolId, uint256 multiplier) external;

    /**
     * @notice Activates or deactivates a pool
     * @param poolId The pool ID
     * @param isActive The new active status
     */
    function setPoolActive(uint256 poolId, bool isActive) external;
}
