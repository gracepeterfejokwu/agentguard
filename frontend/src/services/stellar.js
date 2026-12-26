
import {
  rpc,
  Contract,
  TransactionBuilder,
  Networks,
  scValToNative,
} from "@stellar/stellar-sdk";

export const CONTRACT_ID =
  "CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3Y";

export const OWNER_ADDRESS =
  "GB64MP5XOTKGFXQUGWKQUMIEIBDTWILHVYMQ6QPOJIN6VDNUUM77TXYI";

export const AGENT_ADDRESS =
  "GDGB76XR2HKHMLSXJMVJJ7AHOVT55JASVYB6NSAADOTDZCBJCN3GLIAJ";

export const server = new rpc.Server(
  "https://soroban-testnet.stellar.org"
);

export const NETWORK_PASSPHRASE = Networks.TESTNET;

export async function getAgentConfig() {
  const account = await server.getAccount(OWNER_ADDRESS);

  const transaction = new TransactionBuilder(account, {
    fee: "100",
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(new Contract(CONTRACT_ID).call("get_agent"))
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
