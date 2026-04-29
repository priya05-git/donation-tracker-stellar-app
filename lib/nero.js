import { ethers } from "ethers";

// Replace this with your actual deployed contract address on Nero testnet
export const CONTRACT_ADDRESS = "0xc86Dc542dF5E5Ea3ec9674aC2dc5C4F62d867131";

export const NERO_NETWORK = {
    chainId: "0x2B1", // 689 in hex
    chainName: "NERO Testnet",
    nativeCurrency: {
        name: "NERO",
        symbol: "NERO",
        decimals: 18
    },
    rpcUrls: ["https://rpc-testnet.nerochain.io"],
    blockExplorerUrls: ["https://testnet.neroscan.io"]
};

// Minimal ABI for the DonationTracker contract
const ABI = [
    "function createCause(string memory _name, string memory _description, uint256 _goalAmount) external",
    "function donateToCause(uint256 _causeId, string memory _message) external payable",
    "function getCause(uint256 _causeId) external view returns (tuple(address organizer, string name, string description, uint256 goalAmount, uint256 raisedAmount, uint32 donorCount, uint256 topDonation, bool isGoalMet, uint256 createdAt))",
    "function getDonorTotal(uint256 _causeId, address _donor) external view returns (uint256)",
    "function causeCount() external view returns (uint256)"
];

export const checkConnection = async () => {
    if (!window.ethereum) return null;
    try {
        const accounts = await window.ethereum.request({ method: "eth_accounts" });
        if (accounts.length > 0) {
            return { publicKey: accounts[0] };
        }
        return null;
    } catch {
        return null;
    }
};

export const connectWallet = async () => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");
    try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        await switchToNeroNetwork();
        return { publicKey: accounts[0] };
    } catch (err) {
        throw new Error(err.message || "Failed to connect wallet");
    }
};

export const switchToNeroNetwork = async () => {
    try {
        await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: NERO_NETWORK.chainId }]
        });
    } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
            await window.ethereum.request({
                method: "wallet_addEthereumChain",
                params: [NERO_NETWORK]
            });
        } else {
            throw switchError;
        }
    }
};

const getContract = async (withSigner = false) => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");
    const provider = new ethers.BrowserProvider(window.ethereum);
    if (withSigner) {
        const signer = await provider.getSigner();
        return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    }
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
};

export const createCause = async (payload) => {
    if (!payload?.name) throw new Error("name is required");
    if (!payload?.goalAmount) throw new Error("goalAmount is required");

    const contract = await getContract(true);
    // Convert goalAmount to BigInt and adjust for decimals if needed (assuming goalAmount is in NERO, so 18 decimals)
    const goalInWei = ethers.parseEther(payload.goalAmount.toString());
    
    const tx = await contract.createCause(
        payload.name,
        payload.description || "",
        goalInWei
    );
    return await tx.wait();
};

export const donateToCause = async (payload) => {
    if (!payload?.causeId) throw new Error("causeId is required");
    if (!payload?.amount) throw new Error("amount is required");

    const contract = await getContract(true);
    const amountInWei = ethers.parseEther(payload.amount.toString());
    
    const tx = await contract.donateToCause(
        payload.causeId,
        payload.message || "",
        { value: amountInWei }
    );
    return await tx.wait();
};

export const getCause = async (id) => {
    if (!id) throw new Error("id is required");
    const contract = await getContract();
    const data = await contract.getCause(id);
    return {
        organizer: data.organizer,
        name: data.name,
        description: data.description,
        goalAmount: data.goalAmount,
        raisedAmount: data.raisedAmount,
        donorCount: data.donorCount,
        topDonation: data.topDonation,
        isGoalMet: data.isGoalMet,
        createdAt: data.createdAt
    };
};

export const listCauses = async () => {
    const contract = await getContract();
    const count = await contract.causeCount();
    const causes = [];
    for (let i = 1n; i <= count; i++) {
        causes.push(i.toString()); // Just returning IDs for simplicity, like original
    }
    return causes;
};

export const getDonorTotal = async (causeId, donor) => {
    if (!causeId) throw new Error("causeId is required");
    if (!donor) throw new Error("donor address is required");
    const contract = await getContract();
    const total = await contract.getDonorTotal(causeId, donor);
    return total;
};

export const getTopDonation = async (causeId) => {
    if (!causeId) throw new Error("causeId is required");
    const contract = await getContract();
    const cause = await contract.getCause(causeId);
    return cause.topDonation;
};

export const getCauseCount = async () => {
    const contract = await getContract();
    const count = await contract.causeCount();
    return Number(count);
};
