// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { Script, console2 } from "forge-std/Script.sol";
import { ERC1967Proxy } from "@openzeppelin/contracts/proxy/ERC1967/ERC1967Proxy.sol";
import { StakeToken } from "../src/StakeToken.sol";
import { RewardToken } from "../src/RewardToken.sol";
import { StakingPool } from "../src/StakingPool.sol";

/**
 * @title Deploy
 * @notice Deployment script for the Staking Protocol
 * @dev Deploys all contracts with UUPS proxy pattern
 *
 * Usage:
 * - Local: forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
 * - Sepolia: forge script script/Deploy.s.sol --rpc-url $SEPOLIA_RPC_URL --broadcast --verify
 */
contract Deploy is Script {
    // Default emission rate: 0.0001 tokens per second per staked token (scaled by 1e18)
    // This results in roughly 8.64% APY at 1x multiplier
    uint256 public constant DEFAULT_EMISSION_RATE = 1e14;

    // Deployed contract addresses
    address public stakeToken;
    address public rewardToken;
    address public stakingPool;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        console2.log("Deploying contracts with deployer:", deployer);
        console2.log("Deployer balance:", deployer.balance);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy StakeToken
        stakeToken = deployStakeToken(deployer);
        console2.log("StakeToken deployed at:", stakeToken);

        // 2. Deploy RewardToken
        rewardToken = deployRewardToken(deployer);
        console2.log("RewardToken deployed at:", rewardToken);

        // 3. Deploy StakingPool
        stakingPool = deployStakingPool(deployer, stakeToken, rewardToken);
        console2.log("StakingPool deployed at:", stakingPool);

        // 4. Configure RewardToken to allow StakingPool to mint
        RewardToken(rewardToken).setStakingContract(stakingPool);
        console2.log("RewardToken configured: StakingPool can mint");

        vm.stopBroadcast();

        // Log final deployment summary
        logDeploymentSummary();
    }

    function deployStakeToken(address owner) internal returns (address) {
        // Deploy implementation
        StakeToken implementation = new StakeToken();
        console2.log("StakeToken implementation:", address(implementation));

        // Deploy proxy
        bytes memory initData = abi.encodeWithSelector(StakeToken.initialize.selector, owner);

        ERC1967Proxy proxy = new ERC1967Proxy(address(implementation), initData);

        return address(proxy);
    }

    function deployRewardToken(address owner) internal returns (address) {
        // Deploy implementation
        RewardToken implementation = new RewardToken();
        console2.log("RewardToken implementation:", address(implementation));

        // Deploy proxy
        bytes memory initData = abi.encodeWithSelector(RewardToken.initialize.selector, owner);

        ERC1967Proxy proxy = new ERC1967Proxy(address(implementation), initData);

        return address(proxy);
    }

    function deployStakingPool(
        address owner,
        address _stakeToken,
        address _rewardToken
    )
        internal
        returns (address)
    {
        // Deploy implementation
        StakingPool implementation = new StakingPool();
        console2.log("StakingPool implementation:", address(implementation));

        // Deploy proxy
        bytes memory initData = abi.encodeWithSelector(
            StakingPool.initialize.selector, _stakeToken, _rewardToken, DEFAULT_EMISSION_RATE, owner
        );

        ERC1967Proxy proxy = new ERC1967Proxy(address(implementation), initData);

        return address(proxy);
    }

    function logDeploymentSummary() internal view {
        console2.log("");
        console2.log("========================================");
        console2.log("       DEPLOYMENT SUMMARY");
        console2.log("========================================");
        console2.log("");
        console2.log("StakeToken (Proxy):", stakeToken);
        console2.log("RewardToken (Proxy):", rewardToken);
        console2.log("StakingPool (Proxy):", stakingPool);
        console2.log("");
        console2.log("Emission Rate:", DEFAULT_EMISSION_RATE);
        console2.log("");
        console2.log("Pool 0 (Linear): 1x multiplier, manual claim");
        console2.log("Pool 1 (Compound): 1.5x multiplier, auto-compound");
        console2.log("");
        console2.log("========================================");
        console2.log("");
        console2.log("Add these to your .env.local:");
        console2.log("");
        console2.log("NEXT_PUBLIC_STAKE_TOKEN_ADDRESS=", stakeToken);
        console2.log("NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=", rewardToken);
        console2.log("NEXT_PUBLIC_STAKING_POOL_ADDRESS=", stakingPool);
        console2.log("");
    }
}
