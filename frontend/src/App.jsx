
import { useCallback, useEffect, useState } from "react";

import { getAgentConfig } from "./services/stellar.js";

import {
  connectWallet,
  getWalletNetwork,
  disconnectWallet,
} from "./services/wallet.js";

import { registerAgent } from "./services/registerAgent.js";

import {
  updateAgentLimit,
  setAgentEnabled,
} from "./services/manageAgent.js";

import "./App.css";

const STROOPS_PER_XLM = 10_000_000n;

const CONTRACT_ID =
  "CDGCFG5ZS7LCT7XSMZI53355UCNI4VBP6WVPHNA2QQMKS3ZRFTMMDI3Y";

function formatXLM(value) {
  const amount = Number(BigInt(value ?? 0)) / Number(STROOPS_PER_XLM);

  return amount.toLocaleString("en-US", {
    maximumFractionDigits: 7,
  });
}

function shortenAddress(address) {
  if (!address) return "Not available";
  return `${address.slice(0, 8)}...${address.slice(-8)}`;
}

export default function App() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [walletAddress, setWalletAddress] = useState("");
  const [walletNetwork, setWalletNetwork] = useState("");
  const [walletLoading, setWalletLoading] = useState(false);
  const [walletError, setWalletError] = useState("");

  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registrationError, setRegistrationError] = useState("");

  const [managementLoading, setManagementLoading] = useState(false);
  const [managementMessage, setManagementMessage] = useState("");
  const [managementError, setManagementError] = useState("");
  const [newLimit, setNewLimit] = useState("");

  const [activeSection, setActiveSection] = useState("overview");

  const isOwner = Boolean(walletAddress && config?.owner === walletAddress);
  const isTestnet = String(walletNetwork).toLowerCase().includes("testnet");

  const loadAgentConfig = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getAgentConfig();
      setConfig(result);
    } catch (err) {
      console.error(err);
      setError(err.message || "Could not load contract configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAgentConfig();
  }, [loadAgentConfig]);

  async function handleConnect() {
    setWalletLoading(true);
    setWalletError("");

    try {
      const address = await connectWallet();
      const network = await getWalletNetwork();

      setWalletAddress(address);
      setWalletNetwork(network);
    } catch (err) {
      setWalletError(err.message || "Wallet connection failed.");
    } finally {
      setWalletLoading(false);
    }
  }

  async function handleDisconnect() {
    setWalletLoading(true);
    setWalletError("");

    try {
      await disconnectWallet();
      setWalletAddress("");
      setWalletNetwork("");
    } catch (err) {
      setWalletError(err.message || "Wallet disconnection failed.");
    } finally {
      setWalletLoading(false);
    }
  }

  async function handleRegister() {
    setRegistrationLoading(true);
    setRegistrationMessage("");
    setRegistrationError("");

    try {
      if (!isOwner) {
        throw new Error("Connect the registered owner wallet first.");
      }

      if (!isTestnet) {
        throw new Error("Switch your wallet to Stellar Testnet.");
      }

      await registerAgent();
      setRegistrationMessage("Registration verified on-chain.");
      await loadAgentConfig();
    } catch (err) {
      setRegistrationError(err.message || "Registration failed.");
    } finally {
      setRegistrationLoading(false);
    }
  }

  async function handleUpdateLimit(event) {
    event.preventDefault();

    setManagementLoading(true);
    setManagementMessage("");
    setManagementError("");

    try {
      if (!isOwner) {
        throw new Error("Connect the registered owner wallet first.");
      }

      if (!isTestnet) {
        throw new Error("Switch to Stellar Testnet.");
      }

      const value = newLimit.trim();

      if (!/^\d+(\.\d{1,7})?$/.test(value)) {
        throw new Error("Enter a valid XLM amount with up to 7 decimal places.");
      }

      const [whole, fraction = ""] = value.split(".");
      const stroops =
        BigInt(whole) * STROOPS_PER_XLM +
        BigInt(fraction.padEnd(7, "0"));

      if (stroops <= 0n) {
        throw new Error("The limit must be greater than zero.");
      }

      if (stroops < BigInt(config.total_spent)) {
        throw new Error("The limit cannot be lower than recorded spending.");
      }

      await updateAgentLimit(stroops);

      setNewLimit("");
      setManagementMessage("Spending limit updated and verified on-chain.");
      await loadAgentConfig();
    } catch (err) {
      console.error(err);
      setManagementError(err.message || "Could not update spending limit.");
    } finally {
      setManagementLoading(false);
    }
  }

  async function handleToggleAgent() {
    setManagementLoading(true);
    setManagementMessage("");
    setManagementError("");

    try {
      if (!isOwner) {
        throw new Error("Connect the registered owner wallet first.");
      }

      if (!isTestnet) {
        throw new Error("Switch to Stellar Testnet.");
      }

      const nextEnabled = !config.enabled;

      await setAgentEnabled(nextEnabled);

      setManagementMessage(
        nextEnabled ? "Agent enabled on-chain." : "Agent disabled on-chain."
      );

      await loadAgentConfig();
    } catch (err) {
      console.error(err);
      setManagementError(err.message || "Could not change agent permission.");
    } finally {
      setManagementLoading(false);
    }
  }

  const spent = config ? BigInt(config.total_spent) : 0n;
  const limit = config ? BigInt(config.spending_limit) : 0n;
  const remaining = limit > spent ? limit - spent : 0n;

  const usage = limit > 0n
    ? Math.min(100, Number((spent * 10000n) / limit) / 100)
    : 0;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          AGENTGUARD
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {[
            ["overview", "▦", "Overview"],
            ["activity", "◷", "Activity"],
            ["settings", "⚙", "Settings"],
          ].map(([section, icon, label]) => (
            <button
              key={section}
              className={`nav-item ${activeSection === section ? "active" : ""}`}
              onClick={() => setActiveSection(section)}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="network-dot" />
          <div>
            <strong>Stellar Testnet</strong>
            <small>Development network</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">CONTROL CENTER</p>
            <h1>
              {activeSection === "overview"
                ? "Agent Overview"
                : activeSection === "settings"
                  ? "Agent Settings"
                  : "Activity"}
            </h1>
            <p>Manage your AI agent's financial permissions.</p>
          </div>

          <div className="network-badge">
            <span />
            Stellar Testnet
          </div>
        </header>

        {activeSection === "overview" && (
          <section className="welcome-card">
            <div>
              <span className="welcome-tag">YOUR FINANCIAL CONTROL LAYER</span>
              <h2>Your agent. Your rules.</h2>
              <p>Set spending boundaries and monitor your AI agent's permissions.</p>
            </div>
            <div className="shield-art">⬡</div>
          </section>
        )}

        <section className="panel wallet-panel">
          <div className="panel-heading">
            <div>
              <h3>Varial Wallet</h3>
              <p>Connect your Stellar wallet to AGENTGUARD</p>
            </div>
            <span className="demo-label">
              {walletAddress ? "Connected" : "Not connected"}
            </span>
          </div>

          {walletAddress ? (
            <>
              <div className="details-list">
                <div>
                  <span>Wallet address</span>
                  <strong>{walletAddress}</strong>
                </div>
                <div>
                  <span>Wallet network</span>
                  <strong>{walletNetwork}</strong>
                </div>
              </div>

              <button
                className="secondary-button"
                onClick={handleDisconnect}
                disabled={walletLoading}
              >
                {walletLoading ? "Please wait..." : "Disconnect wallet"}
              </button>
            </>
          ) : (
            <button
              className="primary-button"
              onClick={handleConnect}
              disabled={walletLoading}
            >
              {walletLoading ? "Connecting..." : "Connect Varial wallet"}
            </button>
          )}

          {walletError && <p className="feedback-message error-message">{walletError}</p>}

          {walletAddress && (
            <p className="feedback-message">
              {isOwner
                ? "Your wallet is the registered contract owner."
                : "This wallet is not the registered contract owner."}
              {" "}
              {isTestnet ? "Connected to Testnet." : "Switch to Testnet."}
            </p>
          )}
        </section>

        {loading && <section className="panel">Loading on-chain data...</section>}

        {error && (
          <section className="panel">
            <p className="feedback-message error-message">{error}</p>
            <button className="secondary-button" onClick={loadAgentConfig}>
              Retry
            </button>
          </section>
        )}

        {!loading && !error && !config && (
          <section className="panel">
            <h3>New Agent Registration</h3>
            <p>Register an agent configuration on the deployed contract.</p>
            <button
              className="primary-button"
              onClick={handleRegister}
              disabled={registrationLoading || !isOwner || !isTestnet}
            >
              {registrationLoading ? "Registering..." : "Register agent"}
            </button>
            {registrationMessage && <p className="feedback-message">{registrationMessage}</p>}
            {registrationError && <p className="feedback-message error-message">{registrationError}</p>}
          </section>
        )}

        {!loading && !error && config && activeSection === "overview" && (
          <>
            <section>
              <div className="section-heading">
                <div>
                  <h2>Financial overview</h2>
                  <p>Live configuration from your deployed Soroban contract</p>
                </div>
                <span className="demo-label">LIVE ON-CHAIN DATA</span>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <span className="stat-label">TOTAL SPENDING LIMIT</span>
                  <strong>{formatXLM(config.spending_limit)} <small>XLM</small></strong>
                  <span className="stat-note">On-chain maximum spending allowance</span>
                </article>

                <article className="stat-card">
                  <span className="stat-label">TOTAL SPENT</span>
                  <strong>{formatXLM(config.total_spent)} <small>XLM</small></strong>
                  <span className="stat-note">Cumulative amount recorded by contract</span>
                </article>

                <article className="stat-card">
                  <span className="stat-label">REMAINING ALLOWANCE</span>
                  <strong>{formatXLM(remaining)} <small>XLM</small></strong>
                  <span className="stat-note">Limit minus recorded spending</span>
                </article>
              </div>
            </section>

            <div className="content-grid">
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Spending usage</h3>
                    <p>On-chain allowance consumption</p>
                  </div>
                  <span className="usage-percent">{usage.toFixed(1)}%</span>
                </div>

                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${usage}%` }} />
                </div>

                <div className="progress-labels">
                  <span>{formatXLM(spent)} XLM used</span>
                  <span>{formatXLM(limit)} XLM limit</span>
                </div>
              </section>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>AI Agent Permission</h3>
                    <p>The contract's current permission state</p>
                  </div>
                  <span className={`status ${config.enabled ? "approved" : "rejected"}`}>
                    {config.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>

                <div className="agent-control">
                  <div>
                    <strong>Agent access</strong>
                    <p>{config.enabled ? "Spending requests are permitted by the contract." : "Spending requests are disabled."}</p>
                  </div>
                </div>
              </section>
            </div>

            <section className="panel activity-panel">
              <div className="section-heading">
                <div>
                  <h2>Contract details</h2>
                  <p>Currently displayed contract configuration</p>
                </div>
                <span className="settings-icon">⚙</span>
              </div>

              <div className="details-list">
                <div>
                  <span>Contract ID</span>
                  <strong>{CONTRACT_ID}</strong>
                </div>
                <div>
                  <span>Owner address</span>
                  <strong>{config.owner}</strong>
                </div>
                <div>
                  <span>Agent address</span>
                  <strong>{config.agent}</strong>
                </div>
              </div>

              <button className="secondary-button" onClick={loadAgentConfig}>
                Refresh on-chain data
              </button>
            </section>
          </>
        )}

        {!loading && !error && config && activeSection === "settings" && (
          <>
            <section className="panel">
              <div className="section-heading">
                <div>
                  <h2>Spending limit</h2>
                  <p>Update the maximum cumulative amount recorded by the contract.</p>
                </div>
                <span className="settings-icon">⚙</span>
              </div>

              <form className="limit-form" onSubmit={handleUpdateLimit}>
                <label htmlFor="new-limit">New spending limit (XLM)</label>
                <input
                  id="new-limit"
                  type="number"
                  min="0"
                  step="0.0000001"
                  placeholder="For example, 501"
                  value={newLimit}
                  onChange={(event) => setNewLimit(event.target.value)}
                  disabled={managementLoading}
                />

                <button
                  className="primary-button"
                  type="submit"
                  disabled={managementLoading || !isOwner || !isTestnet || !newLimit.trim()}
                >
                  {managementLoading ? "Processing..." : "Update spending limit"}
                </button>
              </form>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>AI Agent Permission</h3>
                  <p>Enable or disable the contract's authorization check.</p>
                </div>
                <span className={`status ${config.enabled ? "approved" : "rejected"}`}>
                  {config.enabled ? "Enabled" : "Disabled"}
                </span>
              </div>

              <div className="agent-control">
                <div>
                  <strong>Agent permission</strong>
                  <p>Current status: {config.enabled ? "Enabled" : "Disabled"}</p>
                </div>

                <button
                  className={config.enabled ? "secondary-button" : "primary-button"}
                  onClick={handleToggleAgent}
                  disabled={managementLoading || !isOwner || !isTestnet}
                >
                  {managementLoading
                    ? "Processing..."
                    : config.enabled
                      ? "Disable agent"
                      : "Enable agent"}
                </button>
              </div>
            </section>

            {!isOwner && (
              <p className="feedback-message">
                Connect the registered owner wallet to manage these settings.
              </p>
            )}

            {isOwner && !isTestnet && (
              <p className="feedback-message error-message">
                Switch your wallet to Stellar Testnet before making changes.
              </p>
            )}

            {managementMessage && (
              <p className="feedback-message">{managementMessage}</p>
            )}

            {managementError && (
              <p className="feedback-message error-message">{managementError}</p>
            )}
          </>
        )}

        {!loading && !error && config && activeSection === "activity" && (
          <section className="panel activity-panel">
            <div className="section-heading">
              <div>
                <h2>Activity</h2>
                <p>On-chain spending information</p>
              </div>
              <span className="activity-count">Aggregate only</span>
            </div>

            <div className="activity-list">
              <div className="activity-row">
                <div className="activity-symbol">↗</div>
                <div className="activity-description">
                  <strong>Total recorded spending</strong>
                  <small>Stored in the AGENTGUARD contract</small>
                </div>
                <strong className="activity-amount">{formatXLM(config.total_spent)} XLM</strong>
              </div>
            </div>

            <p className="feedback-message">
              The current contract stores cumulative spending, not individual
              transaction records. A detailed transaction history is not
              available yet.
            </p>

            <button className="secondary-button" onClick={loadAgentConfig}>
              Refresh activity data
            </button>
          </section>
        )}

        <footer>
          <span>AGENTGUARD © 2026</span>
          <span>Powered by Stellar Soroban</span>
        </footer>
      </main>
    </div>
  );
}