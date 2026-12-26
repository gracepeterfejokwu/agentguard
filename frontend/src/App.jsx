
import { useState } from 'react';
import './App.css';

const initialActivity = [
  { id: 1, name: 'API service payment', amount: 12, status: 'Approved', time: 'Today' },
  { id: 2, name: 'Cloud computing', amount: 25, status: 'Approved', time: 'Yesterday' },
  { id: 3, name: 'AI research tools', amount: 8, status: 'Approved', time: 'Yesterday' },
];

function App() {
  const [enabled, setEnabled] = useState(true);
  const [limit, setLimit] = useState(500);
  const [spent, setSpent] = useState(45);
  const [amount, setAmount] = useState('');
  const [activity, setActivity] = useState(initialActivity);
  const [message, setMessage] = useState('');

  const remaining = Math.max(limit - spent, 0);
  const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;

  function requestSpend(event) {
    event.preventDefault();
    const value = Number(amount);

    if (!enabled) {
      setMessage('Your AI agent is disabled.');
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setMessage('Enter a valid spending amount.');
      return;
    }

    if (value > remaining) {
      setMessage('Request rejected: spending limit exceeded.');
      setActivity((previous) => [
        {
          id: Date.now(),
          name: 'Spending request',
          amount: value,
          status: 'Rejected',
          time: 'Just now',
        },
        ...previous,
      ]);
      return;
    }

    setSpent((previous) => previous + value);
    setActivity((previous) => [
      {
        id: Date.now(),
        name: 'AI agent spending request',
        amount: value,
        status: 'Approved',
        time: 'Just now',
      },
      ...previous,
    ]);
    setMessage('Demo request approved. No real XLM was transferred.');
    setAmount('');
  }

  function saveLimit(event) {
    event.preventDefault();
    const value = Number(event.target.limit.value);

    if (!Number.isFinite(value) || value <= 0 || value < spent) {
      setMessage('The limit must be positive and cannot be below total spent.');
      return;
    }

    setLimit(value);
    setMessage('Demo spending limit updated.');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <span>AGENTGUARD</span>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <a className="nav-item active" href="#overview">▦ <span>Overview</span></a>
          <a className="nav-item" href="#activity">◷ <span>Activity</span></a>
          <a className="nav-item" href="#settings">⚙ <span>Settings</span></a>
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

        <section className="welcome-card">
          <div>
            <div className="welcome-tag">YOUR FINANCIAL CONTROL LAYER</div>
            <h2>Your agent. Your rules.</h2>
            <p>Set spending boundaries and monitor your AI agent's activity.</p>
          </div>
          <div className="shield-art">⬡</div>
        </section>

        <section className="section-heading">
          <div>
            <h2>Financial overview</h2>
            <p>Your current spending allowance</p>
          </div>
          <span className="demo-label">DEMO DATA</span>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">TOTAL SPENDING LIMIT</span>
            <strong>{limit.toLocaleString()} <small>XLM</small></strong>
            <span className="stat-note">Maximum permitted spending</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">TOTAL SPENT</span>
            <strong>{spent.toLocaleString()} <small>XLM</small></strong>
            <span className="stat-note">Recorded demo spending</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">AVAILABLE BALANCE</span>
            <strong>{remaining.toLocaleString()} <small>XLM</small></strong>
            <span className="stat-note">Remaining allowance</span>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel spending-panel">
            <div className="panel-heading">
              <div>
                <h3>Spending usage</h3>
                <p>Agent allowance consumption</p>
              </div>
              <span className="usage-percent">{percentage.toFixed(1)}%</span>
            </div>

            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${percentage}%` }} />
            </div>
            <div className="progress-labels">
              <span>{spent} XLM used</span>
              <span>{limit} XLM limit</span>
            </div>

            <div className="agent-control">
              <div>
                <strong>AI Agent Permission</strong>
                <p>{enabled ? 'Agent is allowed to request spending.' : 'Agent spending requests are blocked.'}</p>
              </div>
              <button
                className={`toggle ${enabled ? 'on' : ''}`}
                onClick={() => {
                  setEnabled(!enabled);
                  setMessage(!enabled ? 'Demo agent enabled.' : 'Demo agent disabled.');
                }}
                aria-label="Toggle agent permission"
              >
                <span />
              </button>
            </div>
          </div>

          <div className="panel settings-panel" id="settings">
            <div className="panel-heading">
              <div>
                <h3>Spending controls</h3>
                <p>Configure your demo allowance</p>
              </div>
              <span className="settings-icon">⚙</span>
            </div>

            <form onSubmit={saveLimit} className="limit-form">
              <label htmlFor="limit">Maximum spending limit (XLM)</label>
              <input id="limit" name="limit" type="number" min={spent || 1} defaultValue={limit} />
              <button className="primary-button" type="submit">Update demo limit</button>
            </form>

            <form onSubmit={requestSpend} className="spend-form">
              <label htmlFor="amount">Test a spending request (XLM)</label>
              <input
                id="amount"
                type="number"
                min="0.0000001"
                step="any"
                placeholder="Enter amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <button className="secondary-button" type="submit">Request spending</button>
            </form>

            {message && <div className="feedback-message" role="status">{message}</div>}
          </div>
        </section>

        <section className="panel activity-panel" id="activity">
          <div className="panel-heading">
            <div>
              <h3>Recent activity</h3>
              <p>Latest spending requests in this demo</p>
            </div>
            <span className="activity-count">{activity.length} records</span>
          </div>

          <div className="activity-list">
            {activity.map((item) => (
              <div className="activity-row" key={item.id}>
                <div className="activity-symbol">↗</div>
                <div className="activity-description">
                  <strong>{item.name}</strong>
                  <small>{item.time}</small>
                </div>
                <strong className="activity-amount">{item.amount} XLM</strong>
                <span className={`status ${item.status.toLowerCase()}`}>{item.status}</span>
              </div>
            ))}
          </div>
        </section>

        <footer>
          <span>AGENTGUARD © 2026</span>
          <span>Built on Stellar · Testnet demo</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
