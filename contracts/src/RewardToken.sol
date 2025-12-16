// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { ERC20Upgradeable } from "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import { OwnableUpgradeable } from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import { UUPSUpgradeable } from "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import { Initializable } from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import { IRewardToken } from "./interfaces/IRewardToken.sol";

/**
 * @title RewardToken
 * @author Web3 Staking Protocol
 * @notice ERC-20 token used for staking rewards
 * @dev Only the authorized staking contract can mint new tokens
 */
contract RewardToken is Initializable, ERC20Upgradeable, OwnableUpgradeable, UUPSUpgradeable, IRewardToken {
    // ============ State Variables ============

    /// @notice Address of the staking contract authorized to mint tokens
    address private _stakingContract;

    // ============ Storage Gap ============

    /// @dev Reserved storage space for future upgrades
    uint256[49] private __gap;

    // ============ Events ============

    /// @notice Emitted when the staking contract address is updated
    /// @param oldContract The previous staking contract address
    /// @param newContract The new staking contract address
    event StakingContractUpdated(address indexed oldContract, address indexed newContract);

    // ============ Errors ============

    /// @notice Thrown when a non-staking contract tries to mint
    error OnlyStakingContract();

    /// @notice Thrown when setting staking contract to zero address
    error ZeroAddress();

    // ============ Modifiers ============

    /// @notice Ensures only the staking contract can call the function
    modifier onlyStakingContract() {
        if (msg.sender != _stakingContract) {
            revert OnlyStakingContract();
        }
        _;
    }

    // ============ Constructor ============

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    // ============ Initializer ============

    /**
     * @notice Initializes the RewardToken contract
     * @param initialOwner The address of the initial owner
     */
    function initialize(address initialOwner) external initializer {
        __ERC20_init("Reward Token", "RWD");
        __Ownable_init(initialOwner);
    }

    // ============ External Functions ============

    /**
     * @notice Mints reward tokens to a recipient
     * @dev Only callable by the staking contract
     * @param to The address to receive the minted tokens
     * @param amount The amount of tokens to mint
     */
    function mint(address to, uint256 amount) external override onlyStakingContract {
        _mint(to, amount);
    }

    /**
     * @notice Sets the staking contract address authorized to mint
     * @dev Only callable by the owner
     * @param stakingContract The address of the staking contract
     */
    function setStakingContract(address stakingContract) external override onlyOwner {
        if (stakingContract == address(0)) {
            revert ZeroAddress();
        }

        address oldContract = _stakingContract;
        _stakingContract = stakingContract;

        emit StakingContractUpdated(oldContract, stakingContract);
    }

    /**
     * @notice Returns the address of the staking contract
     * @return The staking contract address
     */
    function getStakingContract() external view override returns (address) {
        return _stakingContract;
    }

    // ============ Internal Functions ============

    /**
     * @notice Authorizes contract upgrades
     * @dev Only the owner can upgrade the contract
     * @param newImplementation The address of the new implementation
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner { }
}
