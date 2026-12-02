// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title GioBountyRegistry
/// @notice Public, append-only attestation log for GIO AI Bounty Intelligence on X Layer.
///         A verifier records its verdict on a bounty (hash of the canonical listing JSON + source URL),
///         and anyone can later link a real on-chain payout transaction to that bounty.
///         The contract holds no funds and has no payable functions.
contract GioBountyRegistry {
    enum Verdict { Unknown, Verified, Caution, Scam }

    struct Attestation {
        address verifier;
        uint64 timestamp;
        uint64 deadline;      // unix seconds, as read from the source listing
        uint16 score;         // 0..100 GIO opportunity score
        uint8 riskLevel;      // 0 low .. 3 critical
        Verdict verdict;
        bytes32 listingHash;  // keccak256 of the canonical listing JSON the verdict was computed on
        string sourceUrl;     // official listing URL
    }

    struct Payout {
        bytes32 txHash;       // payout transaction (on X Layer or any chain, see chainId)
        uint64 chainId;
        address reporter;
        uint64 timestamp;
    }

    address public owner;
    mapping(address => bool) public isVerifier;

    /// bountyId = keccak256(abi.encodePacked(sourceUrl))
    mapping(bytes32 => Attestation[]) private _attestations;
    mapping(bytes32 => Payout[]) private _payouts;
    mapping(bytes32 => bool) public payoutSeen; // keccak256(chainId, txHash) -> already linked
    bytes32[] public bountyIds;
    mapping(bytes32 => bool) private _known;

    event VerifierSet(address indexed verifier, bool allowed);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event BountyAttested(bytes32 indexed bountyId, address indexed verifier, Verdict verdict, uint16 score, uint8 riskLevel, bytes32 listingHash, string sourceUrl);
    event PayoutLinked(bytes32 indexed bountyId, uint64 indexed chainId, bytes32 indexed txHash, address reporter);

    error NotOwner();
    error NotVerifier();
    error BadScore();
    error BadRisk();
    error EmptyUrl();
    error UnknownBounty();
    error DuplicatePayout();
    error ZeroAddress();

    modifier onlyOwner() { if (msg.sender != owner) revert NotOwner(); _; }
    modifier onlyVerifier() { if (!isVerifier[msg.sender]) revert NotVerifier(); _; }

    constructor() {
        owner = msg.sender;
        isVerifier[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit VerifierSet(msg.sender, true);
    }

    function setVerifier(address verifier, bool allowed) external onlyOwner {
        if (verifier == address(0)) revert ZeroAddress();
        isVerifier[verifier] = allowed;
        emit VerifierSet(verifier, allowed);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function bountyIdOf(string calldata sourceUrl) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(sourceUrl));
    }

    function attest(
        string calldata sourceUrl,
        bytes32 listingHash,
        uint16 score,
        uint8 riskLevel,
        Verdict verdict,
        uint64 deadline
    ) external onlyVerifier returns (bytes32 bountyId) {
        if (bytes(sourceUrl).length == 0) revert EmptyUrl();
        if (score > 100) revert BadScore();
        if (riskLevel > 3) revert BadRisk();
        bountyId = bountyIdOf(sourceUrl);
        if (!_known[bountyId]) { _known[bountyId] = true; bountyIds.push(bountyId); }
        _attestations[bountyId].push(Attestation(msg.sender, uint64(block.timestamp), deadline, score, riskLevel, verdict, listingHash, sourceUrl));
        emit BountyAttested(bountyId, msg.sender, verdict, score, riskLevel, listingHash, sourceUrl);
    }

    /// @notice Link a real payout tx to an attested bounty. Anyone may report; the app re-verifies the tx on-chain.
    function linkPayout(bytes32 bountyId, uint64 chainId, bytes32 txHash) external {
        if (!_known[bountyId]) revert UnknownBounty();
        bytes32 key = keccak256(abi.encodePacked(chainId, txHash));
        if (payoutSeen[key]) revert DuplicatePayout();
        payoutSeen[key] = true;
        _payouts[bountyId].push(Payout(txHash, chainId, msg.sender, uint64(block.timestamp)));
        emit PayoutLinked(bountyId, chainId, txHash, msg.sender);
    }

    function bountyCount() external view returns (uint256) { return bountyIds.length; }
    function attestationCount(bytes32 bountyId) external view returns (uint256) { return _attestations[bountyId].length; }
    function payoutCount(bytes32 bountyId) external view returns (uint256) { return _payouts[bountyId].length; }
    function attestationAt(bytes32 bountyId, uint256 i) external view returns (Attestation memory) { return _attestations[bountyId][i]; }
    function payoutAt(bytes32 bountyId, uint256 i) external view returns (Payout memory) { return _payouts[bountyId][i]; }

    function latest(bytes32 bountyId) external view returns (Attestation memory a, uint256 payouts) {
        uint256 n = _attestations[bountyId].length;
        if (n == 0) revert UnknownBounty();
        return (_attestations[bountyId][n - 1], _payouts[bountyId].length);
    }
}
