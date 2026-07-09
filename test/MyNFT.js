const { expect } = require("chai");

describe("MyNFT", function () {
  it("Should mint NFT with tokenURI", async function () {
    const [owner] = await ethers.getSigners();

    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();

    await nft.mint("cat.json");

    expect(await nft.ownerOf(0)).to.equal(owner.address);
    expect(await nft.balanceOf(owner.address)).to.equal(1);
    expect(await nft.tokenURI(0)).to.equal("cat.json");
    expect(await nft.nextTokenId()).to.equal(1);
  });

  it("Should approve and transfer NFT", async function () {
    const [owner, buyer] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    await nft.mint("cat.json");
  
    await nft.approve(buyer.address, 0);
  
    expect(await nft.getApproved(0)).to.equal(buyer.address);
  
    await nft.connect(buyer).transferFrom(owner.address, buyer.address, 0);
  
    expect(await nft.ownerOf(0)).to.equal(buyer.address);
    expect(await nft.balanceOf(owner.address)).to.equal(0);
    expect(await nft.balanceOf(buyer.address)).to.equal(1);
  });

  it("Should set approval for all and transfer NFT", async function () {
    const [owner, operator, buyer] = await ethers.getSigners();
  
    const MyNFT = await ethers.getContractFactory("MyNFT");
    const nft = await MyNFT.deploy();
  
    await nft.mint("cat.json");
    await nft.mint("dog.json");
  
    await nft.setApprovalForAll(operator.address, true);
  
    expect(await nft.isApprovedForAll(owner.address, operator.address)).to.equal(true);
  
    await nft.connect(operator).transferFrom(owner.address, buyer.address, 1);
  
    expect(await nft.ownerOf(1)).to.equal(buyer.address);
    expect(await nft.balanceOf(owner.address)).to.equal(1);
    expect(await nft.balanceOf(buyer.address)).to.equal(1);
  });
});