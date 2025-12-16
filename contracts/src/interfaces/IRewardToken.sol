// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/**
 * @title IRewardToken
 * @notice Interface for the reward token that can be minted by the staking contract
 */
interface IRewardToken is IERC20 {
    /**
     * @notice Mints reward tokens to a recipient
     * @param to The address to receive the minted tokens
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) external;

    /**
     * @notice Sets the staking contract address that is authorized to mint
     * @param stakingContract The address of the staking contract
     */
    function setStakingContract(address stakingContract) external;

    /**
     * @notice Returns the address of the staking contract
     */
    function getStakingContract() external view returns (address);
}
