// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract NFTMarketplace is ReentrancyGuard {
    struct Listing {
        address seller;
        uint256 price;
    }

    event ItemListed(
        address indexed seller,
        address indexed nftAddress,
        uint256 indexed tokenId,
        uint256 price
    );

    event ItemBought(
        address indexed buyer,
        address indexed nftAddress,
        uint256 indexed tokenId,
        uint256 price
    );

    event ItemCanceled(
        address indexed seller,
        address indexed nftAddress,
        uint256 indexed tokenId
    );

    event ItemUpdated(
        address indexed seller,
        address indexed nftAddress,
        uint256 indexed tokenId,
        uint256 newPrice
    );

    mapping(address => mapping(uint256 => Listing)) public listings;

    error PriceMustBeGreaterThanZero();
    error AlreadyListed();
    error NotNFTOwner();
    error MarketplaceNotApproved();
    error ItemNotListed();
    error NotSeller();
    error ETHTransferFailed();
    error IncorrectETHAmount();
    error NotListed();

    modifier isListed(address nftAddress, uint256 tokenId) {
        if (listings[nftAddress][tokenId].price == 0) {
            revert ItemNotListed();
        }

        _;
    }

    modifier isSeller(address nftAddress, uint256 tokenId) {
        if (listings[nftAddress][tokenId].seller != msg.sender) {
            revert NotSeller();
        }

        _;
    }

    function listItem(
        address nftAddress,
        uint256 tokenId,
        uint256 price
    ) public {
        if (price == 0) {
            revert PriceMustBeGreaterThanZero();
        }

        if (listings[nftAddress][tokenId].price > 0) {
            revert AlreadyListed();
        }

        IERC721 nft = IERC721(nftAddress);

        if (nft.ownerOf(tokenId) != msg.sender) {
            revert NotNFTOwner();
        }

        if (
            nft.getApproved(tokenId) != address(this) &&
            !nft.isApprovedForAll(msg.sender, address(this))
        ) {
            revert MarketplaceNotApproved();
        }

        listings[nftAddress][tokenId] = Listing({
            seller: msg.sender,
            price: price
        });

        emit ItemListed(
            msg.sender,
            nftAddress,
            tokenId,
            price
        );
    }

    function buyItem(
        address nftAddress,
        uint256 tokenId
    )
        external payable nonReentrant
    {
        Listing memory listing = listings[nftAddress][tokenId];

        if (listing.price == 0) {
            revert NotListed();
        }

        if (msg.value != listing.price) {
            revert IncorrectETHAmount();
        }

        delete listings[nftAddress][tokenId];

        IERC721(nftAddress).safeTransferFrom(
            listing.seller,
            msg.sender,
            tokenId
        );

        (bool success, ) = payable(listing.seller).call{
            value: listing.price
        }("");

        if (!success) {
            revert ETHTransferFailed();
        }

        emit ItemBought(
            msg.sender,
            nftAddress,
            tokenId,
            listing.price
        );
    }

    function cancelListing(
        address nftAddress,
        uint256 tokenId
    )
        public
        isListed(nftAddress, tokenId)
        isSeller(nftAddress, tokenId)
    {
        delete listings[nftAddress][tokenId];

        emit ItemCanceled(msg.sender, nftAddress, tokenId);
    }

    function updateListing(
    address nftAddress,
    uint256 tokenId,
    uint256 newPrice
    ) public {
        if (newPrice == 0) {
            revert PriceMustBeGreaterThanZero();
        }

        Listing storage listing = listings[nftAddress][tokenId];

        if (listing.price == 0) {
            revert ItemNotListed();
        }

        if (listing.seller != msg.sender) {
            revert NotSeller();
        }

        listing.price = newPrice;

        emit ItemUpdated(
            msg.sender,
            nftAddress,
            tokenId,
            newPrice
        );
    }
}
