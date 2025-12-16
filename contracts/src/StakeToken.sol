// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { ERC20Upgradeable } from "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import { OwnableUpgradeable } from "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import { UUPSUpgradeable } from "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import { Initializable } from "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

/**
 * @title StakeToken
 * @author Web3 Staking Protocol
 * @notice ERC-20 token used for staking with demo mint functionality
 * @dev Allows each wallet to mint demo tokens once for testing purposes
 */
contract StakeToken is Initializable, ERC20Upgradeable, OwnableUpgradeable, UUPSUpgradeable {
    // ============ Constants ============

    /// @notice Amount of tokens minted for demo (1,000 tokens with 18 decimals)
    uint256 public constant DEMO_MINT_AMOUNT = 1_000 * 10 ** 18;

    // ============ State Variables ============

    /// @notice Tracks whether an address has already minted demo tokens
    mapping(address => bool) public hasMintedDemo;

    // ============ Storage Gap ============

    /// @dev Reserved storage space for future upgrades
    uint256[49] private __gap;

    // ============ Events ============

    /// @notice Emitted when a user mints demo tokens
    /// @param user The address that minted tokens
    /// @param amount The amount of tokens minted
    event DemoMint(address indexed user, uint256 amount);

    // ============ Errors ============

    /// @notice Thrown when a user tries to mint demo tokens more than once
    error AlreadyMintedDemo();

    // ============ Constructor ============

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    // ============ Initializer ============

    /**
     * @notice Initializes the StakeToken contract
     * @param initialOwner The address of the initial owner
     */
    function initialize(address initialOwner) external initializer {
        __ERC20_init("Stake Token", "STK");
        __Ownable_init(initialOwner);
    }

    // ============ External Functions ============

    /**
     * @notice Mints demo tokens for testing purposes
     * @dev Each wallet can only mint once, receiving 1,000 STK tokens
     */
    function mintForDemo() external {
        if (hasMintedDemo[msg.sender]) {
            revert AlreadyMintedDemo();
        }

        hasMintedDemo[msg.sender] = true;
        _mint(msg.sender, DEMO_MINT_AMOUNT);

        emit DemoMint(msg.sender, DEMO_MINT_AMOUNT);
    }

    /**
     * @notice Checks if an address has already minted demo tokens
     * @param account The address to check
     * @return True if the address has already minted demo tokens
     */
    function hasAddressMintedDemo(address account) external view returns (bool) {
        return hasMintedDemo[account];
    }

    // ============ Internal Functions ============

    /**
     * @notice Authorizes contract upgrades
     * @dev Only the owner can upgrade the contract
     * @param newImplementation The address of the new implementation
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyOwner { }
}
