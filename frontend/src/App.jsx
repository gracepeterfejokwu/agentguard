
import { useEffect, useState } from 'react';
import { getAgentConfig } from './services/stellar.js';
import {
  connectWallet,
  getWalletNetwork,
  disconnectWallet,
} from './services/wallet.js';
import { registerAgent } from './services/registerAgent.js';
import './App.css';

const STROOPS_PER_XLM = 10000000n;

const CONTRACT_ID =
  'CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3';

const NEW_CONTRACT_ID =
  'CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3';

function formatXlm(stroops) {
  if (stroops === null || stroops === undefined) return '—';

  const value = BigInt(stroops);
  const whole = value / STROOPS_PER_XLM;
  const fraction = (value % STROOPS_PER_XLM)
    .toString()
    .padStart(7, '0')
    .replace(/0+$/, '');

  return fraction ? `${whole}.${fraction}` : whole.toString();
}

function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [walletAddress, setWalletAddress] = useState('');
  const [walletNetwork, setWalletNetwork] = useState('');
  const [walletLoading, setWalletLoading] = useState(false);
  const [walletError, setWalletError] = useState('');

  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState('');
  const [registrationError, setRegistrationError] = useState('');

  async function loadAgentConfig() {
    setLoading(true);
    setError('');

    try {
      const result = await getAgentConfig();
      setConfig(result);
    } catch (err) {
      console.error('Could not load AGENTGUARD contract:', err);
      setError(err.message || 'Could not connect to Stellar Testnet.');
    } finally {
      setLoading(false);
    }
  }

  async function handleConnectWallet() {
    setWalletLoading(true);
    setWalletError('');

    try {
      const address = await connectWallet();
      const network = await getWalletNetwork();

      setWalletAddress(address);
      setWalletNetwork(network);

      console.log('Varial wallet connected:', address);
      console.log('Wallet network:', network);
    } catch (err) {
      console.error('Varial connection failed:', err);
      setWalletError(err.message || 'Wallet connection failed.');
    } finally {
      setWalletLoading(false);
    }
  }

  async function handleDisconnectWallet() {
    setWalletError('');
    setRegistrationError('');
    setRegistrationMessage('');

    try {
      await disconnectWallet();
      setWalletAddress('');
      setWalletNetwork('');
    } catch (err) {
      console.error('Wallet disconnect failed:', err);
      setWalletError(err.message || 'Could not disconnect wallet.');
    }
  }

  async function handleRegisterAgent() {
    setRegistrationLoading(true);
    setRegistrationMessage('');
    setRegistrationError('');

    try {
      if (!walletAddress) {
        throw new Error('Connect your Varial wallet first.');
      }

      if (!isTestnet) {
        throw new Error('Switch your wallet to Stellar Testnet.');
      }

      await registerAgent();

      setRegistrationMessage(
        'Registration transaction submitted. Verify the result on Stellar Testnet before relying on this configuration.'
      );

      await loadAgentConfig();
    } catch (err) {
      console.error('Agent registration failed:', err);
      setRegistrationError(
        err.message || 'Agent registration failed.'
      );
    } finally {
      setRegistrationLoading(false);
    }
  }

  useEffect(() => {
    loadAgentConfig();
  }, []);

  const limit = config
    ? Number(config.spending_limit) / Number(STROOPS_PER_XLM)
    : 0;

  const spent = config
    ? Number(config.total_spent) / Number(STROOPS_PER_XLM)
    : 0;

  const percentage = limit > 0
    ? Math.min((spent / limit) * 100, 100)
    : 0;

  const isTestnet = String(walletNetwork).toLowerCase().includes('test');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <span>AGENTGUARD</span>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          <a className="nav-item active" href="#overview">
            ▦ <span>Overview</span>
          </a>
          <a className="nav-item" href="#activity">
            ◷ <span>Activity</span>
          </a>
          <a className="nav-item" href="#settings">
            ⚙ <span>Settings</span>
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="network-dot" />
          <div>
            <strong>Stellar Testnet</strong>
            <small>Development network</small>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <div className="eyebrow">CONTROL CENTER</div>
            <h1>Agent Overview</h1>
            <p>Manage your AI agent's financial permissions.</p>
          </div>

          <div className="network-badge">
            <span /> Stellar Testnet
          </div>
        </header>

        {/* VARIAL WALLET */}
        <section className="panel" style={{ marginBottom: '24px' }}>
          <div className="panel-heading">
            <div>
              <h3>Varial Wallet</h3>
              <p>Connect your Stellar wallet to AGENTGUARD</p>
            </div>

            <span className="activity-count">
              {walletAddress ? 'Connected' : 'Not connected'}
            </span>
          </div>

          {walletAddress ? (
            <div className="limit-form">
              <label>Wallet address</label>
              <small style={{ overflowWrap: 'anywhere' }}>
                {walletAddress}
              </small>

              <label>Wallet network</label>
              <small>{walletNetwork || 'Unknown'}</small>

              <p>
                {isTestnet
                  ? 'Your wallet is connected to Testnet.'
                  : 'Warning: Your wallet does not appear to be on Testnet. Switch networks before using AGENTGUARD.'}
              </p>

              <button
                className="secondary-button"
                type="button"
                onClick={handleDisconnectWallet}
              >
                Disconnect wallet
              </button>

              <div style={{ marginTop: '20px' }}>
                <h3>New Agent Registration</h3>
                <p>
                  Register your Varial wallet as owner of the new
                  AGENTGUARD contract, with a 500 XLM spending limit.
                </p>

                <small style={{ overflowWrap: 'anywhere' }}>
                  New contract: {NEW_CONTRACT_ID}
                </small>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={handleRegisterAgent}
                  disabled={
                    registrationLoading ||
                    !isTestnet ||
                    walletAddress !==
                      'GB64MP5XOTKGFXQUGWKQUMIEIBDTWILHVYMQ6QPOJIN6VDNUUM77TXYI'
                  }
                >
                  {registrationLoading
                    ? 'Registering...'
                    : 'Register agent on new contract'}
                </button>

                {registrationMessage && (
                  <div className="feedback-message" role="status">
                    {registrationMessage}
                  </div>
                )}

                {registrationError && (
                  <div className="feedback-message" role="alert">
                    {registrationError}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button
              className="secondary-button"
              type="button"
              onClick={handleConnectWallet}
              disabled={walletLoading}
            >
              {walletLoading ? 'Connecting...' : 'Connect Varial'}
            </button>
          )}

          {walletError && (
            <div className="feedback-message" role="alert">
              {walletError}
            </div>
          )}
        </section>

        <section className="welcome-card">
          <div>
            <div className="welcome-tag">
              YOUR FINANCIAL CONTROL LAYER
            </div>
            <h2>Your agent. Your rules.</h2>
            <p>
              Set spending boundaries and monitor your AI agent's permissions.
            </p>
          </div>

          <div className="shield-art">⬡</div>
        </section>

        <section className="section-heading">
          <div>
            <h2>Financial overview</h2>
            <p>Live configuration from your deployed Soroban contract</p>
          </div>

          <span className="demo-label">
            {loading
              ? 'LOADING'
              : error
                ? 'CONNECTION ERROR'
                : 'LIVE ON-CHAIN DATA'}
          </span>
        </section>

        {error && (
          <div className="feedback-message" role="alert">
            {error}

            <button
              className="secondary-button"
              onClick={loadAgentConfig}
              type="button"
            >
              Try again
            </button>
          </div>
        )}

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">TOTAL SPENDING LIMIT</span>

            <strong>
              {loading ? '—' : formatXlm(config.spending_limit)}
              <small> XLM</small>
            </strong>

            <span className="stat-note">
              On-chain maximum spending allowance
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">TOTAL SPENT</span>

            <strong>
              {loading ? '—' : formatXlm(config.total_spent)}
              <small> XLM</small>
            </strong>

            <span className="stat-note">
              Cumulative amount recorded by contract
            </span>
          </div>

          <div className="stat-card">
            <span className="stat-label">REMAINING ALLOWANCE</span>

            <strong>
              {loading
                ? '—'
                : formatXlm(
                    BigInt(config.spending_limit) -
                    BigInt(config.total_spent)
                  )}
              <small> XLM</small>
            </strong>

            <span className="stat-note">
              Available within the configured limit
            </span>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel spending-panel">
            <div className="panel-heading">
              <div>
                <h3>Spending usage</h3>
                <p>On-chain allowance consumption</p>
              </div>

              <span className="usage-percent">
                {loading ? '—' : `${percentage.toFixed(1)}%`}
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${loading ? 0 : percentage}%`,
                }}
              />
            </div>

            <div className="progress-labels">
              <span>
                {loading ? '—' : formatXlm(config.total_spent)} XLM used
              </span>

              <span>
                {loading ? '—' : formatXlm(config.spending_limit)} XLM limit
              </span>
            </div>

            <div className="agent-control">
              <div>
                <strong>AI Agent Permission</strong>

                <p>
                  {loading
                    ? 'Loading permission status...'
                    : config.enabled
                      ? 'The contract currently allows spending requests.'
                      : 'The contract currently blocks spending requests.'}
                </p>
              </div>

              <span
                className={`status ${
                  config?.enabled ? 'approved' : 'rejected'
                }`}
              >
                {loading
                  ? 'Loading'
                  : config.enabled
                    ? 'Enabled'
                    : 'Disabled'}
              </span>
            </div>
          </div>

          <div className="panel settings-panel" id="settings">
            <div className="panel-heading">
              <div>
                <h3>Contract details</h3>
                <p>Currently displayed contract configuration</p>
              </div>

              <span className="settings-icon">⚙</span>
            </div>

            {loading ? (
              <p>Loading contract details...</p>
            ) : config ? (
              <div className="limit-form">
                <label>Contract ID</label>
                <small style={{ overflowWrap: 'anywhere' }}>
                  {CONTRACT_ID}
                </small>

                <label>Owner address</label>
                <small style={{ overflowWrap: 'anywhere' }}>
                  {config.owner}
                </small>

                <label>Agent address</label>
                <small style={{ overflowWrap: 'anywhere' }}>
                  {config.agent}
                </small>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={loadAgentConfig}
                >
                  Refresh on-chain data
                </button>
              </div>
            ) : (
              <p>Contract details are unavailable.</p>
            )}
          </div>
        </section>

        <section className="panel activity-panel" id="activity">
          <div className="panel-heading">
            <div>
              <h3>Activity</h3>
              <p>On-chain spending information</p>
            </div>

            <span className="activity-count">Aggregate only</span>
          </div>

          <div className="activity-row">
            <div className="activity-symbol">↗</div>

            <div className="activity-description">
              <strong>Total recorded spending</strong>
              <small>Stored in the AGENTGUARD contract</small>
            </div>

            <strong className="activity-amount">
              {loading
                ? '—'
                : `${formatXlm(config.total_spent)} XLM`}
            </strong>
          </div>

          <p>
            The current contract stores cumulative spending, not individual
            transaction records. A detailed transaction history is not
            available yet.
          </p>
        </section>

        <footer>
          <span>AGENTGUARD © 2026</span>
          <span>Powered by Stellar Soroban</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
