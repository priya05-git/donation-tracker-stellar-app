<div align="center">
  <img src="./public/logo.png" width="200" alt="Nero Donation Tracker Logo">
</div>

# Nero Chain Donation Tracker

A React + Vite DApp for creating donation causes, securely donating with MetaMask, and querying leaderboard-style stats from a Solidity smart contract deployed on the **Nero Testnet**.

**Contract Address** - `0xc86Dc542dF5E5Ea3ec9674aC2dc5C4F62d867131`  
**Network** - Nero Testnet (Chain ID: 689)

## Table of Contents

- [What This App Does](#what-this-app-does)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Frontend Flow](#frontend-flow)
- [Contract & API Methods](#contract--api-methods)
- [Prerequisites](#prerequisites)
- [Run Locally](#run-locally)
- [Deploy Contract](#deploy-contract)
- [Troubleshooting](#troubleshooting)

## What This App Does

- **Web3 Integration**: Connects seamlessly to MetaMask.
- **Cause Management**: Create campaigns with organizer details, title, description, and NERO goal amounts.
- **Secure Payments**: Sends transaction requests (in NERO) to directly fund selected causes.
- **On-chain Leaderboard**: Reads real-time EVM state for:
  - Cause information by ID
  - Donor totals for a specific cause
  - Top donation amounts
  - Total number of active causes

## Tech Stack

- **Frontend:** React 19 + Vite
- **Web3 Provider:** `ethers.js` (v6)
- **Wallet Provider:** MetaMask (`window.ethereum`)
- **Smart Contracts:** Solidity (`^0.8.20`)
- **Blockchain Framework:** Hardhat

## Project Structure

```text
.
├─ index.html
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx
│  ├─ App.css
│  └─ index.css
├─ lib/
│  └─ nero.js (Web3 integration layer)
├─ contracts/
│  └─ DonationTracker.sol (Solidity contract)
├─ scripts/
│  └─ deploy.cjs (Hardhat deployment script)
├─ hardhat.config.cjs
└─ package.json
```

## Frontend Flow

1. The landing UI is rendered via `index.html`.
2. React mounts the application via `src/main.jsx` and renders `App.jsx`.
3. The interface is divided into three core tabs:
   - **Create Cause**
   - **Donate**
   - **Leaderboard**
4. User actions call `lib/nero.js`, which handles constructing the `ethers` payloads, prompting MetaMask signatures, and executing read/write calls against the deployed smart contract.

## Contract & API Methods

**Solidity Methods (`contracts/DonationTracker.sol`)**:
- `createCause(string _name, string _description, uint256 _goalAmount)`
- `donateToCause(uint256 _causeId, string _message) payable`
- `getCause(uint256 _causeId)`
- `getDonorTotal(uint256 _causeId, address _donor)`
- `causeCount()`

**Client Functions (`lib/nero.js`)**:
- `connectWallet()`
- `createCause(payload)`
- `donateToCause(payload)`
- `getCause(id)`
- `listCauses()`
- `getDonorTotal(causeId, donor)`
- `getTopDonation(causeId)`
- `getCauseCount()`

## Prerequisites

- Node.js 18+ (or newer LTS)
- npm
- **MetaMask** browser extension
- A dev account loaded with **Testnet NERO** (from the [Nero Faucet](https://app.testnet.nerochain.io/faucet))

## Run Locally

```bash
npm install
npm run dev
```
Navigate to `http://localhost:5173` to interact with the application.

## Deploy Contract

If you want to deploy your own instance of the smart contract to the Nero Testnet:

1. Create a `.env` file in the root directory.
2. Add your MetaMask private key (ensure it has Testnet NERO):
   ```text
   PRIVATE_KEY=0xYourPrivateKeyHere
   ```
3. Run the Hardhat deployment script:
   ```bash
   npx hardhat run scripts/deploy.cjs --network neroTestnet
   ```
4. Copy the new contract address and update `CONTRACT_ADDRESS` in `lib/nero.js`.

## Troubleshooting

- **Wallet not connecting**:
  - Make sure MetaMask is installed, unlocked, and you approve site access.
- **Transaction Failing / "Insufficient Funds"**:
  - Ensure your MetaMask is connected to the **Nero Testnet** (Chain ID: 689) and that you have claimed test NERO from the faucet.
- **RPC Issues**:
  - The default testnet RPC is `https://rpc-testnet.nerochain.io`. Ensure you aren't blocking it via firewall or extensions.
