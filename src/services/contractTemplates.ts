export const FLOW_TOKEN_SOLIDITY = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FlowToken is ERC20, Ownable {
    uint256 public constant PRODUCER_TAX = 5; // 5%

    constructor() ERC20("CryptoFlow Token", "FLOW") Ownable(msg.sender) {}

    /**
     * @dev Claims credits and mints tokens.
     * In a real bridge, this would be triggered by a backend/oracle
     * verifying the off-chain credits.
     */
    function claim(address to, uint256 amount) external onlyOwner {
        uint256 tax = (amount * PRODUCER_TAX) / 100;
        uint256 userAmount = amount - tax;

        _mint(to, userAmount);
        _mint(owner(), tax);
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
`;

export const LEVEL_TOKEN_SOLIDITY = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract LevelBadge is ERC721, Ownable {
    uint256 private _nextTokenId;

    constructor() ERC721("Flow Level Badge", "FLB") Ownable(msg.sender) {}

    function mintBadge(address to, uint256 level) external onlyOwner {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        // Additional metadata logic for level would go here
    }
}
`;
