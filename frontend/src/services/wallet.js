
import varial from '@stellar/varial-sdk';

const TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015';

export async function connectWallet() {
  const connection = await varial.isConnected();

  if (connection.error) {
    throw new Error(connection.error.message);
  }

  if (!connection.isConnected) {
    throw new Error(
      'Varial extension not detected. Open AGENTGUARD in the browser where Varial is installed.'
    );
  }

  const access = await varial.requestAccess();

  if (access.error) {
    throw new Error(access.error.message);
  }

  if (!access.address) {
    throw new Error('No wallet address was returned.');
  }

  return access.address;
}

export async function getWalletNetwork() {
  const result = await varial.getNetwork();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.network;
}

export async function disconnectWallet() {
  const result = await varial.disconnect();

  if (result.error) {
    throw new Error(result.error.message);
  }
}

export async function signAuthEntry(entryXdr, address) {
  const result = await varial.signAuthEntry(entryXdr, {
    networkPassphrase: TESTNET_PASSPHRASE,
    address,
  });

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.signedAuthEntry) {
    throw new Error('Varial did not return a signed authorization entry.');
  }

  if (result.signerAddress !== address) {
    throw new Error('The authorization entry was signed by an unexpected wallet.');
  }

  return result.signedAuthEntry;
}
