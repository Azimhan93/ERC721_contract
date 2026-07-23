const { expect } = require("chai");

describe("NFTMarketplace", function () {
    let nft;
    let marketplace;
    let seller;
    let buyer;
    let listingPrice;
    let nftAddress;
    let marketplaceAddress;
    let tokenId;
  
    beforeEach(async function () {
        [seller, buyer] = await ethers.getSigners();

        const MyNFT = await ethers.getContractFactory("MyNFT");
        nft = await MyNFT.deploy();
    
        const Marketplace = await ethers.getContractFactory("NFTMarketplace");
        marketplace = await Marketplace.deploy();
    
        await nft.mint("cat.json");
        tokenId = 0;
    
        nftAddress = await nft.getAddress();
        marketplaceAddress = await marketplace.getAddress();
    
        listingPrice = ethers.parseEther("2");
    
        await nft.approve(marketplaceAddress, 0);
    });
  
    it("Should revert when listing price is zero", async function () {      
        await expect(
          marketplace.listItem(nftAddress, 0, 0)
        ).to.be.revertedWithCustomError(
          marketplace,
          "PriceMustBeGreaterThanZero"
        );
    });

    it("Should revert when listing is already listed", async function () {         
        await marketplace.listItem(nftAddress, 0, listingPrice);
      
        await expect(
          marketplace.listItem(nftAddress, 0, listingPrice)
        ).to.be.revertedWithCustomError(
          marketplace,
          "AlreadyListed"
        );
      });

      it("Should revert when buyer sends too little ETH", async function () {
        await marketplace.listItem(nftAddress, tokenId, listingPrice);
      
        await expect(
          marketplace.connect(buyer).buyItem(nftAddress, tokenId, {
            value: ethers.parseEther("1"),
          })
        ).to.be.revertedWithCustomError(
          marketplace,
          "IncorrectETHAmount"
        );
      });

      it("Should revert when buyer sends too much ETH", async function () {
        await marketplace.listItem(nftAddress, tokenId, listingPrice);
      
        await expect(
          marketplace.connect(buyer).buyItem(nftAddress, tokenId, {
            value: ethers.parseEther("3"),
          })
        ).to.be.revertedWithCustomError(
          marketplace,
          "IncorrectETHAmount"
        );
      });
  });