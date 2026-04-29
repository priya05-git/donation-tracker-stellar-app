require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");

const NERO_TESTNET_RPC = "https://rpc-testnet.nerochain.io";
// Use a dummy private key for local development compilation purposes if needed.
// IMPORTANT: Replace with an actual private key via environment variables in production.
const PRIVATE_KEY = process.env.PRIVATE_KEY || "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80";

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.20",
  networks: {
    neroTestnet: {
      url: NERO_TESTNET_RPC,
      chainId: 689,
      accounts: [PRIVATE_KEY]
    }
  }
};
