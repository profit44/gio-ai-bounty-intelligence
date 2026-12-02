const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GioBountyRegistry", function () {
  const url = "https://web3.okx.com/xlayer/build-x-series";
  const lh = ethers.keccak256(ethers.toUtf8Bytes('{"title":"X Layer TapeOut Accelerate"}'));
  const tx = ethers.keccak256(ethers.toUtf8Bytes("payout"));
  let reg, owner, alice, bob;

  beforeEach(async () => {
    [owner, alice, bob] = await ethers.getSigners();
    reg = await (await ethers.getContractFactory("GioBountyRegistry")).deploy();
  });

  it("sets deployer as owner and verifier", async () => {
    expect(await reg.owner()).to.equal(owner.address);
    expect(await reg.isVerifier(owner.address)).to.equal(true);
  });

  it("records an attestation and emits event", async () => {
    const id = await reg.bountyIdOf(url);
    expect(id).to.equal(ethers.keccak256(ethers.toUtf8Bytes(url)));
    await expect(reg.attest(url, lh, 88, 0, 1, 1765151940))
      .to.emit(reg, "BountyAttested").withArgs(id, owner.address, 1, 88, 0, lh, url);
    expect(await reg.bountyCount()).to.equal(1n);
    const [a, payouts] = await reg.latest(id);
    expect(a.score).to.equal(88); expect(a.verdict).to.equal(1n); expect(a.sourceUrl).to.equal(url);
    expect(payouts).to.equal(0n);
  });

  it("keeps history and does not duplicate bounty ids", async () => {
    await reg.attest(url, lh, 60, 1, 2, 0);
    await reg.attest(url, lh, 90, 0, 1, 0);
    const id = await reg.bountyIdOf(url);
    expect(await reg.bountyCount()).to.equal(1n);
    expect(await reg.attestationCount(id)).to.equal(2n);
    expect((await reg.attestationAt(id, 0)).score).to.equal(60);
  });

  it("rejects non-verifiers and bad input", async () => {
    await expect(reg.connect(alice).attest(url, lh, 50, 0, 1, 0)).to.be.revertedWithCustomError(reg, "NotVerifier");
    await expect(reg.attest(url, lh, 101, 0, 1, 0)).to.be.revertedWithCustomError(reg, "BadScore");
    await expect(reg.attest(url, lh, 50, 4, 1, 0)).to.be.revertedWithCustomError(reg, "BadRisk");
    await expect(reg.attest("", lh, 50, 0, 1, 0)).to.be.revertedWithCustomError(reg, "EmptyUrl");
  });

  it("owner manages verifiers; others cannot", async () => {
    await expect(reg.connect(alice).setVerifier(bob.address, true)).to.be.revertedWithCustomError(reg, "NotOwner");
    await reg.setVerifier(alice.address, true);
    await reg.connect(alice).attest(url, lh, 70, 1, 1, 0);
    await reg.setVerifier(alice.address, false);
    await expect(reg.connect(alice).attest(url, lh, 70, 1, 1, 0)).to.be.revertedWithCustomError(reg, "NotVerifier");
    await expect(reg.setVerifier(ethers.ZeroAddress, true)).to.be.revertedWithCustomError(reg, "ZeroAddress");
  });

  it("links payouts once per (chainId, txHash) and only for known bounties", async () => {
    const id = await reg.bountyIdOf(url);
    await expect(reg.linkPayout(id, 196, tx)).to.be.revertedWithCustomError(reg, "UnknownBounty");
    await reg.attest(url, lh, 88, 0, 1, 0);
    await expect(reg.connect(alice).linkPayout(id, 196, tx)).to.emit(reg, "PayoutLinked").withArgs(id, 196, tx, alice.address);
    await expect(reg.linkPayout(id, 196, tx)).to.be.revertedWithCustomError(reg, "DuplicatePayout");
    await reg.linkPayout(id, 1952, tx); // same hash, different chain is allowed
    expect(await reg.payoutCount(id)).to.equal(2n);
    expect((await reg.payoutAt(id, 0)).reporter).to.equal(alice.address);
  });

  it("transfers ownership", async () => {
    await reg.transferOwnership(alice.address);
    expect(await reg.owner()).to.equal(alice.address);
    await expect(reg.transferOwnership(bob.address)).to.be.revertedWithCustomError(reg, "NotOwner");
  });

  it("holds no funds (no payable entry points)", async () => {
    await expect(owner.sendTransaction({ to: await reg.getAddress(), value: 1n })).to.be.reverted;
  });
});
