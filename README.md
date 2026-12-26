# AGENTGUARD

**Spending permissions and on-chain limits for AI agents on Stellar.**

AGENTGUARD is a prototype built on Stellar Soroban that lets an owner register an AI agent with a spending limit and an enabled/disabled permission state. The smart contract records authorized spending against that limit.

The goal is to explore how financial permissions for AI agents can be made transparent and verifiable on-chain.

## Screenshots

### Overview

![AGENTGUARD overview](frontend/public/agentguard-overview.png)

### Activity

![AGENTGUARD activity](frontend/public/agentguard-activity.png)

### Settings

![AGENTGUARD settings](frontend/public/agentguard-settings.png)

## How it works

1. The owner connects a Varial wallet.
2. The owner registers an agent address and a spending limit on the Soroban contract.
3. The contract stores the owner, agent, spending limit, cumulative recorded spending, and enabled status.
4. The dashboard reads and displays the contract configuration.

## Live Demo

Try AGENTGUARD here:

[Launch AGENTGUARD](https://agentguard-iota-lac.vercel.app/)

**Network:** Stellar Testnet

## Deployed contract

**Contract ID:**

`CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3Y`

[View contract on Stellar Lab](https://lab.stellar.org/r/testnet/contract/CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3Y)

### Registered configuration

| Setting | Value |
|---|---|
| Owner | Varial wallet |
| Agent | Registered agent wallet |
| Spending limit | 501 XLM |
| Recorded spending at registration | 0 XLM |
| Permission status | Enabled |

The contract's on-chain configuration was read back after registration to verify these values.

## Project structure

```text
agentguard/
├── contracts/
│   ├── Cargo.toml
│   ├── Cargo.lock
│   ├── README.md
│   └── contracts/
│       └── agentguard/
│           ├── Cargo.toml
│           ├── Makefile
│           └── src/
│               ├── lib.rs
│               └── test.rs
├── frontend/
│   ├── public/
│   │   ├── agentguard-overview.png
│   │   ├── agentguard-activity.png
│   │   └── agentguard-settings.png
│   ├── src/
│   │   ├── services/
│   │   │   ├── manageAgent.js
│   │   │   ├── registerAgent.js
│   │   │   ├── stellar.js
│   │   │   └── wallet.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Technology stack

- **Stellar Soroban** — smart contract platform
- **Rust** — smart contract implementation
- **Soroban SDK** — contract development and testing
- **Stellar JavaScript SDK** — frontend blockchain integration
- **Varial SDK** — wallet connection and transaction signing
- **React** — frontend interface
- **Vite** — frontend development and build tooling

## Smart contract functionality

The contract currently provides:

- `register` — registers an owner, agent, and spending limit.
- `authorize_spend` — checks whether a requested amount is within the configured limit and records it if allowed.
- `update_limit` — allows the owner to update the spending limit, subject to validation.
- `set_enabled` — allows the owner to enable or disable the agent.
- `get_agent` — reads the registered configuration.

## Testing

The Soroban contract test suite has five passing tests covering:

1. Agent registration.
2. Spending authorization within the configured limit.
3. Rejection of spending above the limit.
4. Rejection when the agent is disabled.
5. Owner updates to the spending limit.

Run the tests from the contracts workspace:

```bash
cd contracts
cargo test
```

Build the contract:

```bash
stellar contract build
```

## Run the frontend locally

Install dependencies:

```bash
cd frontend
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

The frontend uses Stellar Testnet. Connect a Varial wallet configured for Testnet when using wallet functionality.

## Current prototype limitations

AGENTGUARD is an experimental hackathon prototype, not a production financial security system.

- The contract records authorized spending; it does not itself transfer XLM or other tokens.
- The spending limit does not automatically prevent unrelated payments made outside the contract.
- `authorize_spend` requires authorization from the registered agent address.
- The dashboard supports wallet connection, registration, spending-limit updates, agent enable/disable controls, and reading the registered configuration.
- Activity currently displays aggregate recorded spending rather than a detailed history of individual payments.
- The contract has not undergone a security audit.

Use Stellar Testnet only. Do not use real funds or rely on this prototype to secure production AI-agent payments.

## Project status

AGENTGUARD is under active development. The current milestone demonstrates wallet connection, owner-authorized registration, Soroban contract deployment, and verification of the registered configuration on Stellar Testnet.