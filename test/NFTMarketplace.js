const { expect } = require("chai");

describe("NFTMarketplace", function () {
  it("Should list and buy NFT", async function () {
    const [seller, buyer] = await ethers.getSigners();

    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();

    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();

    await nft.mint("cat.json");

    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const price = ethers.parseEther("2");

    await nft.approve(marketplaceAddress, 0);

    await expect(
      marketplace.listItem(
          nftAddress,
          0,
          price
      )
    )
    .to.emit(marketplace, "ItemListed")
    .withArgs(
        seller.address,
        nftAddress,
        0,
        price
    );

    const sellerBalanceBefore = await ethers.provider.getBalance(seller.address);

    await expect(
      marketplace.connect(buyer).buyItem(nftAddress, 0, {
        value: price,
      })
    )
      .to.emit(marketplace, "ItemBought")
      .withArgs(buyer.address, nftAddress, 0, price);

    const sellerBalanceAfter = await ethers.provider.getBalance(seller.address);

    expect(sellerBalanceAfter - sellerBalanceBefore).to.equal(price);

    expect(await nft.ownerOf(0)).to.equal(buyer.address);

    const listing = await marketplace.listings(nftAddress, 0);

    expect(listing.seller).to.equal(ethers.ZeroAddress);
    expect(listing.price).to.equal(0);
  });

  it("Should cancel listing", async function () {
    const [seller] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();
  
    const price = ethers.parseEther("2");
  
    await nft.approve(marketplaceAddress, 0);
  
    await expect(
      marketplace.listItem(
          nftAddress,
          0,
          price
      )
    )
    .to.emit(marketplace, "ItemListed")
    .withArgs(
        seller.address,
        nftAddress,
        0,
        price
    );
  
    await expect(
      marketplace.cancelListing(nftAddress, 0)
    )
      .to.emit(marketplace, "ItemCanceled")
      .withArgs(seller.address, nftAddress, 0);
  
    const listing = await marketplace.listings(nftAddress, 0);
  
    expect(listing.seller).to.equal(ethers.ZeroAddress);
    expect(listing.price).to.equal(0);
  });

  it("Should update listing price", async function () {
    const [seller] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();
  
    const oldPrice = ethers.parseEther("2");
    const newPrice = ethers.parseEther("3");
  
    await nft.approve(marketplaceAddress, 0);
  
    await marketplace.listItem(
      nftAddress,
      0,
      oldPrice
    );
  
    await expect(
      marketplace.updateListing(
        nftAddress,
        0,
        newPrice
      )
    )
      .to.emit(marketplace, "ItemUpdated")
      .withArgs(
        seller.address,
        nftAddress,
        0,
        newPrice
      );
  
    const listing = await marketplace.listings(
      nftAddress,
      0
    );
  
    expect(listing.price).to.equal(newPrice);
  });

  it("Should revert when listing price is zero", async function () {
    const [seller] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();
  
    await nft.approve(marketplaceAddress, 0);
  
    await expect(
      marketplace.listItem(nftAddress, 0, 0)
    ).to.be.revertedWithCustomError(
      marketplace,
      "PriceMustBeGreaterThanZero"
    );
  });

  it("Should revert when listing is already listed", async function () {
    const [seller] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const price = ethers.parseEther("2");

    await nft.approve(marketplaceAddress, 0);

    await marketplace.listItem(nftAddress, 0, price);
  
    await expect(
      marketplace.listItem(nftAddress, 0, price)
    ).to.be.revertedWithCustomError(
      marketplace,
      "AlreadyListed"
    );
  });

  it("Should revert when buyer sends not enough ETH", async function () {
    const [seller, buyer] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const price = ethers.parseEther("2");

    await nft.approve(marketplaceAddress, 0);

    await marketplace.listItem(nftAddress, 0, price);
  
    await expect(
      marketplace.connect(buyer).buyItem(nftAddress, 0, {
        value: ethers.parseEther("1"),
      })
    ).to.be.revertedWithCustomError(
        marketplace,
        "NotEnoughETH"
      );
  });

  it("Should revert when non-seller cancels listing", async function () {
    const [seller, buyer] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const price = ethers.parseEther("2");

    await nft.approve(marketplaceAddress, 0);

    await marketplace.listItem(nftAddress, 0, price);
  
    await expect(
      marketplace.connect(buyer).cancelListing(nftAddress, 0)
    ).to.be.revertedWithCustomError(
        marketplace,
        "NotSeller"
      );
  });

  it("Should revert when non-seller updates listing", async function () {
    const [seller, buyer] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const oldPrice = ethers.parseEther("2");
    const newPrice = ethers.parseEther("3");
  
    await nft.approve(marketplaceAddress, 0);
  
    await marketplace.listItem(
      nftAddress,
      0,
      oldPrice
    );
  
    await expect(
      marketplace
        .connect(buyer)
        .updateListing(nftAddress, 0, newPrice)
    ).to.be.revertedWithCustomError(
      marketplace,
      "NotSeller"
    );
  });

  it("Should revert when updating price to zero", async function () {
    const [seller] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy();
  
    await nft.mint("cat.json");
  
    const nftAddress = await nft.getAddress();
    const marketplaceAddress = await marketplace.getAddress();

    const price = ethers.parseEther("2");
    const wrongPrice = 0;

    await nft.approve(marketplaceAddress, 0);

    await marketplace.listItem(nftAddress, 0, price);
  
    await expect(
      marketplace.updateListing(nftAddress, 0, wrongPrice)
    ).to.be.revertedWithCustomError(
      marketplace,
      "PriceMustBeGreaterThanZero"
    );
  });
});
