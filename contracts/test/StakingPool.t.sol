// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Test, console2 } from "forge-std/Test.sol";
import { ERC1967Proxy } from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import { StakeToken } from "../src/StakeToken.sol";
import { RewardToken } from "../src/RewardToken.sol";
import { StakingPool } from "../src/StakingPool.sol";
import { IStakingPool } from "../src/interfaces/IStakingPool.sol";

contract StakingPoolTest is Test {
    StakeToken public stakeToken;
    RewardToken public rewardToken;
    StakingPool public stakingPool;

    address public owner = address(1);
    address public user1 = address(2);
    address public user2 = address(3);

    uint256 public constant EMISSION_RATE = 1e14; // 0.0001 per second
    uint256 public constant STAKE_AMOUNT = 1000 ether;

    function setUp() public {
        vm.startPrank(owner);

        // Deploy StakeToken
        StakeToken stakeImpl = new StakeToken();
        bytes memory stakeInitData = abi.encodeWithSelector(StakeToken.initialize.selector, owner);
        ERC1967Proxy stakeProxy = new ERC1967Proxy(address(stakeImpl), stakeInitData);
        stakeToken = StakeToken(address(stakeProxy));

        // Deploy RewardToken
        RewardToken rewardImpl = new RewardToken();
        bytes memory rewardInitData = abi.encodeWithSelector(RewardToken.initialize.selector, owner);
        ERC1967Proxy rewardProxy = new ERC1967Proxy(address(rewardImpl), rewardInitData);
        rewardToken = RewardToken(address(rewardProxy));

        // Deploy StakingPool
        StakingPool poolImpl = new StakingPool();
        bytes memory poolInitData = abi.encodeWithSelector(
            StakingPool.initialize.selector, address(stakeToken), address(rewardToken), EMISSION_RATE, owner
        );
        ERC1967Proxy poolProxy = new ERC1967Proxy(address(poolImpl), poolInitData);
        stakingPool = StakingPool(address(poolProxy));

        // Configure RewardToken
        rewardToken.setStakingContract(address(stakingPool));

        vm.stopPrank();
    }

    // ============ StakeToken Tests ============

    function test_MintForDemo() public {
        vm.startPrank(user1);
        stakeToken.mintForDemo();
        vm.stopPrank();

        assertEq(stakeToken.balanceOf(user1), 1000 ether);
        assertTrue(stakeToken.hasMintedDemo(user1));
    }

    function test_MintForDemoOnlyOnce() public {
        vm.startPrank(user1);
        stakeToken.mintForDemo();

        vm.expectRevert(StakeToken.AlreadyMintedDemo.selector);
        stakeToken.mintForDemo();
        vm.stopPrank();
    }

    // ============ RewardToken Tests ============

    function test_OnlyStakingCanMint() public {
        vm.expectRevert(RewardToken.OnlyStakingContract.selector);
        rewardToken.mint(user1, 100 ether);
    }

    function test_SetStakingContract() public {
        vm.prank(owner);
        rewardToken.setStakingContract(address(0x123));
        assertEq(rewardToken.getStakingContract(), address(0x123));
    }

    function test_SetStakingContractZeroAddress() public {
        vm.prank(owner);
        vm.expectRevert(RewardToken.ZeroAddress.selector);
        rewardToken.setStakingContract(address(0));
    }

    // ============ Staking Tests ============

    function test_Stake() public {
        // Setup: mint demo tokens
        vm.prank(user1);
        stakeToken.mintForDemo();

        // Approve and stake
        vm.startPrank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT);
        stakingPool.stake(STAKE_AMOUNT, 0); // Pool 0 (linear)
        vm.stopPrank();

        // Verify
        assertEq(stakingPool.totalStaked(), STAKE_AMOUNT);
        assertEq(stakingPool.getUserStakeCount(user1), 1);

        IStakingPool.StakePosition[] memory stakes = stakingPool.getUserStakes(user1);
        assertEq(stakes[0].amount, STAKE_AMOUNT);
        assertEq(stakes[0].poolId, 0);
    }

    function test_StakeInvalidPool() public {
        vm.prank(user1);
        stakeToken.mintForDemo();

        vm.startPrank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT);

        vm.expectRevert(StakingPool.InvalidPool.selector);
        stakingPool.stake(STAKE_AMOUNT, 2); // Invalid pool
        vm.stopPrank();
    }

    function test_StakeZeroAmount() public {
        vm.prank(user1);
        stakeToken.mintForDemo();

        vm.startPrank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT);

        vm.expectRevert(StakingPool.InvalidAmount.selector);
        stakingPool.stake(0, 0);
        vm.stopPrank();
    }

    // ============ Unstake Tests ============

    function test_Unstake() public {
        // Setup
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        // Advance time for rewards
        vm.warp(block.timestamp + 1 days);

        // Unstake
        vm.prank(user1);
        stakingPool.unstake(0);

        // Verify
        assertEq(stakingPool.totalStaked(), 0);
        assertEq(stakeToken.balanceOf(user1), STAKE_AMOUNT);

        // User should have received rewards (linear pool mints directly)
        assertTrue(rewardToken.balanceOf(user1) > 0);
    }

    function test_UnstakeInvalidIndex() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        vm.prank(user1);
        vm.expectRevert(StakingPool.InvalidStakeIndex.selector);
        stakingPool.unstake(1);
    }

    // ============ Linear Rewards Tests ============

    function test_LinearRewards() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        // Advance time
        uint256 timeElapsed = 1 days;
        vm.warp(block.timestamp + timeElapsed);

        // Check pending rewards
        uint256 pending = stakingPool.pendingRewards(user1, 0);

        // Expected: amount * time * emissionRate * multiplier / (PRECISION * BASIS_POINTS)
        // 1000e18 * 86400 * 1e14 * 10000 / (1e18 * 10000) = 8.64e18
        uint256 expected = (STAKE_AMOUNT * timeElapsed * EMISSION_RATE * 10_000) / (1e18 * 10_000);
        assertEq(pending, expected);
    }

    function test_ClaimRewards() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        // Advance time
        vm.warp(block.timestamp + 1 days);

        uint256 pending = stakingPool.pendingRewards(user1, 0);

        // Claim
        vm.prank(user1);
        stakingPool.claimRewards(0);

        // Verify
        assertEq(rewardToken.balanceOf(user1), pending);
        assertEq(stakingPool.pendingRewards(user1, 0), 0);
    }

    function test_ClaimAllRewards() public {
        // Setup multiple stakes
        _setupUserStake(user1, STAKE_AMOUNT / 2, 0);

        vm.prank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT / 2);
        vm.prank(user1);
        stakingPool.stake(STAKE_AMOUNT / 2, 0);

        // Advance time
        vm.warp(block.timestamp + 1 days);

        uint256 totalPending = stakingPool.totalPendingRewards(user1);

        // Claim all
        vm.prank(user1);
        stakingPool.claimAllRewards();

        assertEq(rewardToken.balanceOf(user1), totalPending);
    }

    function test_NoRewardsToClaim() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        // No time elapsed
        vm.prank(user1);
        vm.expectRevert(StakingPool.NoRewardsToClaim.selector);
        stakingPool.claimRewards(0);
    }

    // ============ Compound Rewards Tests ============

    function test_CompoundRewards() public {
        _setupUserStake(user1, STAKE_AMOUNT, 1); // Pool 1 (compound)

        // Advance time
        uint256 timeElapsed = 1 days;
        vm.warp(block.timestamp + timeElapsed);

        // Check pending rewards (1.5x multiplier)
        uint256 pending = stakingPool.pendingRewards(user1, 0);

        // Expected with 1.5x multiplier
        uint256 expected = (STAKE_AMOUNT * timeElapsed * EMISSION_RATE * 15_000) / (1e18 * 10_000);
        assertEq(pending, expected);
    }

    function test_CompoundOnUnstake() public {
        _setupUserStake(user1, STAKE_AMOUNT, 1); // Pool 1 (compound)

        // Advance time
        vm.warp(block.timestamp + 1 days);

        uint256 pendingBefore = stakingPool.pendingRewards(user1, 0);
        assertTrue(pendingBefore > 0, "Should have pending rewards");

        // Unstake - rewards are minted to user (simplified compound just has higher multiplier)
        vm.prank(user1);
        stakingPool.unstake(0);

        // User should receive their original stake tokens back
        assertEq(stakeToken.balanceOf(user1), STAKE_AMOUNT);

        // User should also receive reward tokens (compound pool still mints to user)
        assertEq(rewardToken.balanceOf(user1), pendingBefore);
    }

    // ============ APY Tests ============

    function test_APYCalculation() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        uint256 apy = stakingPool.getPoolAPY(0);

        // APY = (emissionRate * multiplier * secondsPerYear * BASIS_POINTS) / (totalStaked * PRECISION)
        // = (1e14 * 10000 * 31536000 * 10000) / (1000e18 * 1e18)
        // This gives us the APY in basis points
        assertTrue(apy > 0);
        console2.log("APY (basis points):", apy);
        console2.log("APY (%):", apy / 100);
    }

    function test_CompoundPoolHigherMultiplier() public {
        // Verify compound pool has higher multiplier than linear pool
        IStakingPool.PoolConfig memory linearConfig = stakingPool.getPoolConfig(0);
        IStakingPool.PoolConfig memory compoundConfig = stakingPool.getPoolConfig(1);

        // Linear pool: 1x multiplier (10000 basis points)
        assertEq(linearConfig.multiplier, 10_000);
        assertFalse(linearConfig.isCompound);

        // Compound pool: 1.5x multiplier (15000 basis points)
        assertEq(compoundConfig.multiplier, 15_000);
        assertTrue(compoundConfig.isCompound);

        // Compound multiplier is higher
        assertGt(compoundConfig.multiplier, linearConfig.multiplier);
    }

    // ============ Emergency Withdraw Tests ============

    function test_EmergencyWithdraw() public {
        _setupUserStake(user1, STAKE_AMOUNT, 0);

        // Advance time for rewards
        vm.warp(block.timestamp + 1 days);

        // Emergency withdraw (forfeits rewards)
        vm.prank(user1);
        stakingPool.emergencyWithdraw(0);

        // User gets stake back but no rewards
        assertEq(stakeToken.balanceOf(user1), STAKE_AMOUNT);
        assertEq(rewardToken.balanceOf(user1), 0);
    }

    // ============ Pause Tests ============

    function test_Pause() public {
        vm.prank(owner);
        stakingPool.pause();

        vm.prank(user1);
        stakeToken.mintForDemo();

        vm.startPrank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT);

        vm.expectRevert();
        stakingPool.stake(STAKE_AMOUNT, 0);
        vm.stopPrank();
    }

    function test_Unpause() public {
        vm.prank(owner);
        stakingPool.pause();

        vm.prank(owner);
        stakingPool.unpause();

        _setupUserStake(user1, STAKE_AMOUNT, 0);
        assertEq(stakingPool.totalStaked(), STAKE_AMOUNT);
    }

    // ============ Admin Tests ============

    function test_SetEmissionRate() public {
        uint256 newRate = 2e14;

        vm.prank(owner);
        stakingPool.setEmissionRate(newRate);

        assertEq(stakingPool.emissionRate(), newRate);
    }

    function test_SetPoolMultiplier() public {
        uint256 newMultiplier = 20_000; // 2x

        vm.prank(owner);
        stakingPool.setPoolMultiplier(0, newMultiplier);

        IStakingPool.PoolConfig memory config = stakingPool.getPoolConfig(0);
        assertEq(config.multiplier, newMultiplier);
    }

    function test_SetPoolActive() public {
        vm.prank(owner);
        stakingPool.setPoolActive(0, false);

        IStakingPool.PoolConfig memory config = stakingPool.getPoolConfig(0);
        assertFalse(config.isActive);

        // Can't stake in inactive pool
        vm.prank(user1);
        stakeToken.mintForDemo();

        vm.startPrank(user1);
        stakeToken.approve(address(stakingPool), STAKE_AMOUNT);

        vm.expectRevert(StakingPool.PoolNotActive.selector);
        stakingPool.stake(STAKE_AMOUNT, 0);
        vm.stopPrank();
    }

    // ============ Upgrade Tests ============

    function test_UpgradeAuthorization() public {
        StakingPool newImpl = new StakingPool();

        // Non-owner cannot upgrade
        vm.prank(user1);
        vm.expectRevert();
        stakingPool.upgradeToAndCall(address(newImpl), "");

        // Owner can upgrade
        vm.prank(owner);
        stakingPool.upgradeToAndCall(address(newImpl), "");
    }

    // ============ Helper Functions ============

    function _setupUserStake(address user, uint256 amount, uint256 poolId) internal {
        vm.prank(user);
        stakeToken.mintForDemo();

        vm.startPrank(user);
        stakeToken.approve(address(stakingPool), amount);
        stakingPool.stake(amount, poolId);
        vm.stopPrank();
    }
}
