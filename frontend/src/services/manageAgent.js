
import varial from "@stellar/varial-sdk";
import { contract, rpc, Networks } from "@stellar/stellar-sdk";
import {
  CONTRACT_ID,
  OWNER_ADDRESS,
  NETWORK_PASSPHRASE,
} from "./stellar.js";
import { getAgentConfig } from "./stellar.js";

const RPC_URL = "https://soroban-testnet.stellar.org";
const server = new rpc.Server(RPC_URL);

async function createOwnerClient() {
  const connection = await varial.isConnected();

  if (connection.error || !connection.isConnected) {
    throw new Error("Connect your Varial wallet first.");
  }

  const access = await varial.requestAccess();

  if (access.error || access.address !== OWNER_ADDRESS) {
    throw new Error("Connect the registered owner wallet.");
  }

  const network = await varial.getNetwork();

  if (
    network.error ||
    !String(network.network).toLowerCase().includes("testnet")
  ) {
    throw new Error("Switch Varial to Stellar Testnet.");
  }

  const signTransaction = async (xdr, options) => {
    const result = await varial.signTransaction(xdr, options);

    if (result.error) {
      throw new Error(result.error.message);
    }

    if (!result.signedTxXdr || result.signerAddress !== OWNER_ADDRESS) {
      throw new Error("Unexpected transaction signer.");
    }

    return result;
  };

  const signAuthEntry = async (xdr, options) => {
    const result = await varial.signAuthEntry(xdr, options);

    if (result.error) {
      throw new Error(result.error.message);
    }

    if (
      !result.signedAuthEntry ||
      result.signerAddress !== OWNER_ADDRESS
    ) {
      throw new Error("Unexpected authorization signer.");
    }

    return result;
  };

  return contract.Client.from({
    contractId: CONTRACT_ID,
    networkPassphrase: NETWORK_PASSPHRASE,
    rpcUrl: RPC_URL,
    server,
    publicKey: OWNER_ADDRESS,
    signTransaction,
    signAuthEntry,
  });
}

export async function updateAgentLimit(newLimitStroops) {
  const amount = BigInt(newLimitStroops);

  if (amount <= 0n) {
    throw new Error("The spending limit must be greater than zero.");
  }

  const client = await createOwnerClient();

  const tx = await contract.Client.invoke(client, "update_limit", {
    new_limit: amount,
  });

  const transactionResult = await tx.signAndSend();
  const config = await getAgentConfig();

  if (BigInt(config.spending_limit) !== amount) {
    throw new Error(
      "The transaction completed, but the updated limit could not be verified."
    );
  }

  return { transactionResult, config };
}

export async function setAgentEnabled(enabled) {
  const client = await createOwnerClient();

  const tx = await contract.Client.invoke(client, "set_enabled", {
    enabled: Boolean(enabled),
  });

  const transactionResult = await tx.signAndSend();
  const config = await getAgentConfig();

  if (config.enabled !== Boolean(enabled)) {
    throw new Error(
      "The transaction completed, but the permission change could not be verified."
    );
  }

  return { transactionResult, config };
}
