
import varial from "@stellar/varial-sdk";
import {
  contract,
  rpc,
  Networks,
  Contract,
  TransactionBuilder,
  scValToNative,
} from "@stellar/stellar-sdk";

const OWNER =
  "GB64MP5XOTKGFXQUGWKQUMIEIBDTWILHVYMQ6QPOJIN6VDNUUM77TXYI";

const AGENT =
  "GDGB76XR2HKHMLSXJMVJJ7AHOVT55JASVYB6NSAADOTDZCBJCN3GLIAJ";

const NEW_CONTRACT_ID =
  "CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3Y";

const RPC_URL = "https://soroban-testnet.stellar.org";
const SPENDING_LIMIT = 5000000000n;

const server = new rpc.Server(RPC_URL);

async function readRegisteredAgent() {
  const account = await server.getAccount(OWNER);

  const transaction = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      new Contract(NEW_CONTRACT_ID).call("get_agent")
    )
    .setTimeout(30)
    .build();

  const simulation = await server.simulateTransaction(transaction);

  if (simulation.error) {
    throw new Error(simulation.error);
  }

  if (!simulation.result?.retval) {
    throw new Error("The contract returned no agent configuration.");
  }

  return scValToNative(simulation.result.retval);
}

export async function registerAgent() {
  const connection = await varial.isConnected();

  if (connection.error || !connection.isConnected) {
    throw new Error("Connect your Varial wallet first.");
  }

  const access = await varial.requestAccess();

  if (access.error || access.address !== OWNER) {
    throw new Error("The connected wallet is not the intended owner.");
  }

  const network = await varial.getNetwork();

  if (
    network.error ||
    String(network.network).toLowerCase() !== "testnet"
  ) {
    throw new Error("Switch Varial to Stellar Testnet.");
  }

  const signTransaction = async (xdr, options) => {
    const result = await varial.signTransaction(xdr, options);

    if (result.error) {
      throw new Error(result.error.message);
    }

    if (!result.signedTxXdr || result.signerAddress !== OWNER) {
      throw new Error("Unexpected transaction signer.");
    }

    return result;
  };

  const signAuthEntry = async (xdr, options) => {
    const result = await varial.signAuthEntry(xdr, options);

    if (result.error) {
      throw new Error(result.error.message);
    }

    if (!result.signedAuthEntry || result.signerAddress !== OWNER) {
      throw new Error("Unexpected authorization signer.");
    }

    return result;
  };

  const client = await contract.Client.from({
    contractId: NEW_CONTRACT_ID,
    networkPassphrase: Networks.TESTNET,
    rpcUrl: RPC_URL,
    server,
    publicKey: OWNER,
    signTransaction,
    signAuthEntry,
  });

  const tx = await contract.Client.invoke(client, "register", {
    owner: OWNER,
    agent: AGENT,
    spending_limit: SPENDING_LIMIT,
  });

  const transactionResult = await tx.signAndSend();

  console.log("Registration transaction result:", transactionResult);

  const config = await readRegisteredAgent();

  if (
    config.owner !== OWNER ||
    config.agent !== AGENT ||
    BigInt(config.spending_limit) !== SPENDING_LIMIT ||
    BigInt(config.total_spent) !== 0n ||
    config.enabled !== true
  ) {
    throw new Error(
      "The transaction returned, but the on-chain configuration did not match the expected registration."
    );
  }

  console.log("Verified on-chain agent configuration:", config);

  return {
    transactionResult,
    config,
  };
}
